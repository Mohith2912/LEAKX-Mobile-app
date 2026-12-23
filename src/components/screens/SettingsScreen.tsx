import React, { useState, useEffect } from 'react';
import {
  ChevronRight,
  User,
  Cpu,
  Bell,
  Moon,
  Globe,
  Gauge,
  Info,
  HelpCircle,
  Shield,
  LogOut,
  ShieldAlert,
  Home,
  Check,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UserProfile } from '../../types';
import { UnifiedHeader } from '../common/UnifiedHeader';

interface SettingsScreenProps {
  onBack: () => void;
  onLogout: () => void;
  onNavigateProfile: () => void;
  onNavigateSupport: () => void;
  onNavigateDevices?: () => void;
  userRole?: 'user' | 'manager';
  userEmail?: string;
  onOpenManager?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onLogout,
  onNavigateProfile,
  onNavigateSupport,
  onNavigateDevices,
  userRole,
  userEmail,
  onOpenManager,
}) => {
  const effectiveEmail =
    userEmail ||
    (typeof window !== 'undefined' ? localStorage.getItem('leakx_user_email') || undefined : undefined);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [language, setLanguage] = useState<UserProfile['language']>('English');
  const [units] = useState('Kg / ₹ INR');
  const [lowBatteryThreshold, setLowBatteryThreshold] = useState<number>(20);
  const [calendarLowMaxGrams, setCalendarLowMaxGrams] = useState<number>(300);
  const [calendarMedMaxGrams, setCalendarMedMaxGrams] = useState<number>(600);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    let active = true;
    leakxApi
      .getProfile(effectiveEmail)
      .then((res) => {
        if (!active || !res.user) return;
        setProfile(res.user);
        setLanguage(res.user.language || 'English');
        setNotificationsEnabled(res.user.notificationPrefs?.pushEnabled ?? true);
        setSmsEnabled(res.user.notificationPrefs?.smsEnabled ?? true);
      })
      .catch(() => {});
    leakxApi
      .getThresholds()
      .then((res) => {
        if (!active || !res.thresholds) return;
        setLowBatteryThreshold(res.thresholds.lowBatteryPercent);
        setCalendarLowMaxGrams(res.thresholds.calendarLowMaxGrams);
        setCalendarMedMaxGrams(res.thresholds.calendarMedMaxGrams);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [effectiveEmail]);

  const handleCycleThresholds = async () => {
    const nextBatt = lowBatteryThreshold === 15 ? 20 : lowBatteryThreshold === 20 ? 25 : 15;
    setLowBatteryThreshold(nextBatt);
    try {
      await leakxApi.updateThresholds({ lowBatteryPercent: nextBatt });
      showToast(`Low-battery alert threshold set to ${nextBatt}%`);
    } catch {
      showToast(`Low-battery alert threshold set to ${nextBatt}% (sync pending)`);
    }
  };

  const handleCycleCalendarRange = async () => {
    const presets = [
      { low: 250, med: 550 },
      { low: 300, med: 600 },
      { low: 350, med: 700 },
    ];
    const idx = presets.findIndex((p) => p.low === calendarLowMaxGrams);
    const next = presets[(idx + 1) % presets.length];
    setCalendarLowMaxGrams(next.low);
    setCalendarMedMaxGrams(next.med);
    try {
      await leakxApi.updateThresholds({
        calendarLowMaxGrams: next.low,
        calendarMedMaxGrams: next.med,
      });
      showToast(`Calendar thresholds: Low ≤${next.low}g, Med ≤${next.med}g`);
    } catch {
      showToast(`Calendar thresholds updated (sync pending)`);
    }
  };

  const handleLanguageCycle = async () => {
    const order: UserProfile['language'][] = ['English', 'Tamil', 'Hindi'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
    try {
      const res = await leakxApi.updateProfile({
        email: profile?.email || effectiveEmail,
        language: next,
      });
      setProfile(res.user);
      showToast(`Language set to ${next}`);
    } catch {
      showToast(`Language set to ${next} (sync pending)`);
    }
  };

  const handleTogglePush = async (checked: boolean) => {
    setNotificationsEnabled(checked);
    try {
      const res = await leakxApi.updateProfile({
        email: profile?.email || effectiveEmail,
        notificationPrefs: {
          pushEnabled: checked,
          smsEnabled,
          inAppEnabled: profile?.notificationPrefs?.inAppEnabled ?? true,
        },
      });
      setProfile(res.user);
      showToast(checked ? 'Push notifications enabled' : 'Push notifications muted');
    } catch {
      showToast('Updated locally (sync pending)');
    }
  };

  const handleToggleSms = async (checked: boolean) => {
    setSmsEnabled(checked);
    try {
      const res = await leakxApi.updateProfile({
        email: profile?.email || effectiveEmail,
        notificationPrefs: {
          pushEnabled: notificationsEnabled,
          smsEnabled: checked,
          inAppEnabled: profile?.notificationPrefs?.inAppEnabled ?? true,
        },
      });
      setProfile(res.user);
      showToast(checked ? 'SMS alerts enabled' : 'SMS alerts disabled');
    } catch {
      showToast('Updated locally (sync pending)');
    }
  };

  const isManager = (userRole || profile?.role) === 'manager';
  const displayName = profile?.name || 'Aadhithya';
  const displayEmail = profile?.email || 'aadhi@email.com';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      {toast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg border border-white/15 flex items-center gap-1.5 text-center">
          <Check size={14} className="text-[#0891B2] shrink-0" />
          <span className="break-words">{toast}</span>
        </div>
      )}

      {/* Unified Obsidian-Navy Header */}
      <UnifiedHeader
        title="Settings"
        subtitle="Account, alerts & system preferences"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-4 no-scrollbar">
        {/* User Card */}
        <button
          type="button"
          onClick={onNavigateProfile}
          className="lx-card w-full p-4 flex items-center justify-between gap-3 cursor-pointer text-left active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-[#0891B2] font-display font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0 border border-[#0891B2]/30">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-sm font-bold text-[#091220] truncate">
                {displayName}
              </h3>
              <p className="text-[12px] text-[#091220] truncate">{displayEmail}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] shrink-0" />
                <span className="text-[10px] text-[#091220] font-semibold truncate">
                  {isManager ? 'Operations Manager' : 'Premium Member'}
                </span>
              </div>
            </div>
          </div>
          <ChevronRight size={18} className="text-[#091220] shrink-0" />
        </button>

        {/* Operations Manager Console (Manager only) */}
        {isManager && (
          <button
            type="button"
            onClick={() => {
              if (onOpenManager) {
                onOpenManager();
              } else {
                showToast('Operations Manager Console is available in manager mode');
              }
            }}
            className="lx-btn-primary w-full min-h-[52px] px-4 py-3.5 border border-[#0891B2]/35 flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <ShieldAlert size={18} />
              </div>
              <div className="text-left min-w-0">
                <p className="font-display text-xs font-bold text-white truncate">
                  Operations Manager Console
                </p>
                <p className="text-[10px] text-[#0891B2] font-medium truncate">
                  Users, 3 hardware devices, leaks &amp; audit log
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-[#0891B2] shrink-0" />
          </button>
        )}

        {/* ACCOUNT Section */}
        <div>
          <h4 className="lx-label mb-2 px-1">Account</h4>
          <div className="lx-card divide-y divide-slate-200/70 overflow-hidden">
            <button
              type="button"
              onClick={onNavigateProfile}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-sky-600 flex items-center justify-center shrink-0">
                  <User size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Profile &amp; Kitchen
                  </h5>
                  <p className="text-[11px] text-[#091220] truncate">
                    {profile?.kitchenLabel || 'Home Kitchen'} · {profile?.preferredProvider || 'Indane'}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onNavigateDevices || onNavigateProfile}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-indigo-600 flex items-center justify-center shrink-0">
                  <Cpu size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Connected Devices
                  </h5>
                  <p className="font-mono-tech text-[11px] text-[#091220] truncate">
                    Manage pairing &amp; hardware
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onNavigateProfile}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-emerald-600 flex items-center justify-center shrink-0">
                  <Home size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Consumer &amp; Address
                  </h5>
                  <p className="font-mono-tech text-[11px] text-[#091220] break-words">
                    {profile?.consumerNumber || 'IND-8842-901'} ·{' '}
                    <span className="font-body">
                      {profile?.deliveryAddress || 'Chennai, Tamil Nadu'}
                    </span>
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>
          </div>
        </div>

        {/* PREFERENCES Section */}
        <div>
          <h4 className="lx-label mb-2 px-1">Preferences</h4>
          <div className="lx-card divide-y divide-slate-200/70 overflow-hidden">
            {/* Notifications Toggle */}
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-amber-600 flex items-center justify-center shrink-0">
                  <Bell size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Push Notifications
                  </h5>
                  <p className="text-[11px] text-[#091220] truncate">Manage leak &amp; refill alerts</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => handleTogglePush(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#091220]/15 peer-focus-visible:ring-2 peer-focus-visible:ring-[#0891B2] peer-focus-visible:ring-offset-1 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#091220]/20 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0891B2]" />
              </label>
            </div>

            {/* SMS Alerts Toggle */}
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-teal-600 flex items-center justify-center shrink-0">
                  <Bell size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    SMS / GSM Alerts
                  </h5>
                  <p className="text-[11px] text-[#091220] truncate">Fallback emergency SMS</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={smsEnabled}
                  onChange={(e) => handleToggleSms(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#091220]/15 peer-focus-visible:ring-2 peer-focus-visible:ring-[#0891B2] peer-focus-visible:ring-offset-1 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#091220]/20 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0891B2]" />
              </label>
            </div>

            {/* Visual Theme Info */}
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center shrink-0">
                  <Moon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    App Appearance
                  </h5>
                  <p className="text-[11px] text-[#091220]/70 truncate">Dark Header · Light Cards</p>
                </div>
              </div>

              <span className="font-mono-tech text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0891B2]/10 text-[#0891B2] shrink-0">
                Active
              </span>
            </div>

            {/* Language */}
            <button
              type="button"
              onClick={handleLanguageCycle}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-sky-600 flex items-center justify-center shrink-0">
                  <Globe size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Language (Tap to switch)
                  </h5>
                  <p className="text-[11px] text-[#091220] truncate">{language}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            {/* Units & Thresholds */}
            <button
              type="button"
              onClick={handleCycleThresholds}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-violet-600 flex items-center justify-center shrink-0">
                  <Gauge size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Low-Battery Alert Threshold (Tap to change)
                  </h5>
                  <p className="font-mono-tech text-[11px] text-[#091220] truncate">
                    Alert when ≤ {lowBatteryThreshold}% ({units})
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            {/* Calendar Consumption Thresholds */}
            <button
              type="button"
              onClick={handleCycleCalendarRange}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-emerald-600 flex items-center justify-center shrink-0">
                  <Gauge size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Calendar Thresholds (Tap to change)
                  </h5>
                  <p className="font-mono-tech text-[11px] text-[#091220] truncate">
                    Low ≤ {calendarLowMaxGrams}g · Med ≤ {calendarMedMaxGrams}g
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>
          </div>
        </div>

        {/* SUPPORT Section */}
        <div>
          <h4 className="lx-label mb-2 px-1">Support</h4>
          <div className="lx-card divide-y divide-slate-200/70 overflow-hidden">
            <button
              type="button"
              onClick={() => showToast('LEAKX v2.5.0 • Connected Safety Platform')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center shrink-0">
                  <Info size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    About LEAKX
                  </h5>
                  <p className="font-mono-tech text-[11px] text-[#091220]/70 truncate">
                    Version 2.5.0
                  </p>
                </div>
              </div>
              <span className="font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#0891B2]/10 text-[#0891B2] shrink-0">
                Latest
              </span>
            </button>

            <button
              type="button"
              onClick={onNavigateSupport}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-emerald-600 flex items-center justify-center shrink-0">
                  <HelpCircle size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Help &amp; Support
                  </h5>
                  <p className="text-[11px] text-[#091220]/70 truncate">FAQ &amp; Contact</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => showToast('Privacy Policy: Zero third-party telemetry sharing')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F2F5FA] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-amber-600 flex items-center justify-center shrink-0">
                  <Shield size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="font-display text-xs font-bold text-[#091220] truncate">
                    Privacy Policy
                  </h5>
                  <p className="text-[11px] text-[#091220]/70 truncate">Local &amp; encrypted safety logs</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[46px] py-3 px-4 rounded-2xl lx-btn-secondary font-display font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
        >
          <LogOut size={16} className="text-red-600" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};
