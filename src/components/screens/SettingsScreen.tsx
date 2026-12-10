import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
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

interface SettingsScreenProps {
  onBack: () => void;
  onLogout: () => void;
  onNavigateProfile: () => void;
  onNavigateSupport: () => void;
  userRole?: 'user' | 'manager';
  userEmail?: string;
  onOpenManager?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onLogout,
  onNavigateProfile,
  onNavigateSupport,
  userRole,
  userEmail,
  onOpenManager,
}) => {
  const effectiveEmail =
    userEmail || (typeof window !== 'undefined' ? localStorage.getItem('leakx_user_email') || undefined : undefined);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(true);
  const [language, setLanguage] = useState<UserProfile['language']>('English');
  const [units] = useState('Kg / ₹ INR');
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
    return () => {
      active = false;
    };
  }, [effectiveEmail]);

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
  const displayName = profile?.name || 'AADHI';
  const displayEmail = profile?.email || 'aadhi@email.com';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full h-full min-h-0 bg-[#f8fafc] text-slate-800 flex flex-col select-none relative overflow-hidden">
      {toast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center space-x-1.5 text-center">
          <Check size={14} className="text-cyan-400 shrink-0" />
          <span className="break-words">{toast}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pb-8 no-scrollbar">
      {/* Top Header */}
      <div className="p-4 flex items-center space-x-3 bg-white border-b border-slate-100 sticky top-0 z-20">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer shrink-0"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-base font-bold text-slate-900 tracking-tight truncate min-w-0">
          Settings
        </h1>
      </div>

      <div className="p-4 space-y-5">
        {/* User Card */}
        <div
          onClick={onNavigateProfile}
          className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between gap-3 cursor-pointer hover:border-slate-200"
        >
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-[#0284c7] text-white font-extrabold text-sm flex items-center justify-center shadow-xs shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 truncate">{displayName}</h3>
              <p className="text-xs text-slate-400 truncate">{displayEmail}</p>
              <div className="flex items-center space-x-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-[10px] text-slate-500 font-semibold truncate">
                  {isManager ? 'Operations Manager' : 'Premium Member'}
                </span>
              </div>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </div>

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
            className="w-full min-h-[48px] px-4 py-3.5 rounded-2xl bg-gradient-to-r from-[#070D1E] to-[#0f172a] border border-cyan-500/40 text-white shadow-md flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-all"
          >
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0">
                <ShieldAlert size={18} />
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-bold text-white truncate">Operations Manager Console</p>
                <p className="text-[10px] text-cyan-200/80 truncate">
                  Users, 3 hardware devices, leaks &amp; audit log
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-cyan-300 shrink-0" />
          </button>
        )}

        {/* ACCOUNT Section */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
            Account
          </h4>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-50 overflow-hidden">
            <button
              onClick={onNavigateProfile}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <User size={16} />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">Profile &amp; Kitchen</h5>
                  <p className="text-[10px] text-slate-400 truncate">
                    {profile?.kitchenLabel || 'Home Kitchen'} · {profile?.preferredProvider || 'Indane'}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400 shrink-0" />
            </button>

            <button
              onClick={onNavigateProfile}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Cpu size={16} />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">Connected Devices</h5>
                  <p className="text-[10px] text-slate-400 truncate">3 hardware devices</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400 shrink-0" />
            </button>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                  <Home size={16} />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">Consumer &amp; Address</h5>
                  <p className="text-[10px] text-slate-400 break-words">
                    {profile?.consumerNumber || 'IND-8842-901'} · {profile?.deliveryAddress || 'Chennai, Tamil Nadu'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PREFERENCES Section */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
            Preferences
          </h4>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-50 overflow-hidden">
            {/* Notifications Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Bell size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Push Notifications</h5>
                  <p className="text-[10px] text-slate-400">Manage leak &amp; refill alerts</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => handleTogglePush(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0284c7]" />
              </label>
            </div>

            {/* SMS Alerts Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Bell size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">SMS / GSM Alerts</h5>
                  <p className="text-[10px] text-slate-400">Fallback emergency SMS</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsEnabled}
                  onChange={(e) => handleToggleSms(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0284c7]" />
              </label>
            </div>

            {/* Dark Mode Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center">
                  <Moon size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Dark Mode</h5>
                  <p className="text-[10px] text-slate-400">App appearance</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={darkModeEnabled}
                  onChange={(e) => setDarkModeEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0284c7]" />
              </label>
            </div>

            {/* Language */}
            <button
              onClick={handleLanguageCycle}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Globe size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Language (Tap to switch)</h5>
                  <p className="text-[10px] text-slate-400">{language}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>

            {/* Units */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Gauge size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Units</h5>
                  <p className="text-[10px] text-slate-400">{units}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </div>
          </div>
        </div>

        {/* SUPPORT Section */}
        <div>
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
            Support
          </h4>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-50 overflow-hidden">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Info size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">About LEAKX</h5>
                  <p className="text-[10px] text-slate-400">Version 2.4.1</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </div>

            <button
              onClick={onNavigateSupport}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HelpCircle size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Help &amp; Support</h5>
                  <p className="text-[10px] text-slate-400">FAQ &amp; Contact</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Shield size={16} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Privacy Policy</h5>
                  <p className="text-[10px] text-slate-400">Data usage</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </div>
          </div>
        </div>

        {/* Logout Button (Page 141) */}
        <button
          onClick={onLogout}
          className="w-full py-3.5 px-4 rounded-2xl bg-[#fff1f2] border border-rose-200 text-rose-600 font-bold text-xs flex items-center justify-center space-x-2 active:scale-98 transition-all cursor-pointer"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
      </div>
    </div>
  );
};
