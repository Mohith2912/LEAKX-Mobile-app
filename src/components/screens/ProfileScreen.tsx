import React, { useState, useEffect } from 'react';
import {
  Edit2,
  User,
  Mail,
  Phone,
  MapPin,
  PhoneCall,
  Plus,
  HelpCircle,
  Shield,
  Info,
  ChevronRight,
  LogOut,
  Check,
  X,
  ShieldAlert,
  Home,
  Hash,
  Globe,
  Bell,
  Settings,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UserProfile } from '../../types';
import { UnifiedHeader } from '../common/UnifiedHeader';

interface ProfileScreenProps {
  onBack?: () => void;
  onOpenSettings?: () => void;
  onLogout?: () => void;
  userRole?: 'user' | 'manager';
  userEmail?: string;
  onOpenManager?: () => void;
}

interface ContactItem {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  onBack,
  onOpenSettings,
  onLogout,
  userRole,
  userEmail,
  onOpenManager,
}) => {
  const effectiveEmail =
    userEmail ||
    (typeof window !== 'undefined' ? localStorage.getItem('leakx_user_email') || undefined : undefined);

  // User profile state
  const [userInfo, setUserInfo] = useState({
    fullName: 'Aadhithya',
    email: 'aadhi@email.com',
    phone: '+91 98765 43210',
    address: 'Chennai, Tamil Nadu',
    kitchenLabel: 'Home Kitchen',
    consumerNumber: 'IND-8842-901',
    preferredProvider: 'Indane' as UserProfile['preferredProvider'],
    language: 'English' as UserProfile['language'],
    role: (userRole || 'user') as 'user' | 'manager',
    memberSince: '2023',
    devicesConnected: 3,
    notificationPrefs: {
      pushEnabled: true,
      smsEnabled: true,
      inAppEnabled: true,
    },
  });

  // Emergency contacts state
  const [emergencyContacts, setEmergencyContacts] = useState<ContactItem[]>([
    {
      id: '1',
      name: 'Priya (Spouse)',
      relation: 'Family',
      phone: '+91 87654 32109',
    },
    {
      id: '2',
      name: 'LEAKX Support',
      relation: '24/7 Support',
      phone: '1800-LEAKX-01',
    },
    {
      id: '3',
      name: 'Fire Emergency',
      relation: 'Services',
      phone: '101',
    },
  ]);

  // Auto Booking state (synced with backend /api/refill, OFF by default)
  const [autoBookingEnabled, setAutoBookingEnabled] = useState(false);
  const [preferredSupplier, setPreferredSupplier] = useState('Indane');
  const [triggerLevel] = useState('Below 25%');
  const [advanceNotice, setAdvanceNotice] = useState('5 days');
  const [autoConfirm] = useState('Enabled');
  const [annualUsedKg, setAnnualUsedKg] = useState(134.8);
  const [annualSpendInr, setAnnualSpendInr] = useState(8574);

  // Modals & Notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Form states
  const [newContactName, setNewContactName] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const [editName, setEditName] = useState(userInfo.fullName);
  const [editEmail, setEditEmail] = useState(userInfo.email);
  const [editPhone, setEditPhone] = useState(userInfo.phone);
  const [editAddress, setEditAddress] = useState(userInfo.address);
  const [editKitchenLabel, setEditKitchenLabel] = useState(userInfo.kitchenLabel);
  const [editConsumerNumber, setEditConsumerNumber] = useState(userInfo.consumerNumber);
  const [editProvider, setEditProvider] = useState<UserProfile['preferredProvider']>(
    userInfo.preferredProvider
  );
  const [editLanguage, setEditLanguage] = useState<UserProfile['language']>(userInfo.language);

  useEffect(() => {
    let active = true;
    leakxApi
      .getProfile(effectiveEmail)
      .then((res) => {
        if (!active || !res.user) return;
        const u = res.user;
        setUserInfo((prev) => ({
          ...prev,
          fullName: u.name,
          email: u.email,
          phone: u.phone,
          address: u.deliveryAddress,
          kitchenLabel: u.kitchenLabel,
          consumerNumber: u.consumerNumber,
          preferredProvider: u.preferredProvider,
          language: u.language,
          role: userRole || u.role,
          notificationPrefs: u.notificationPrefs || prev.notificationPrefs,
        }));
        setPreferredSupplier(u.preferredProvider);
        setEmergencyContacts((prev) => {
          const rest = prev.filter((c) => c.id !== '1');
          return [
            {
              id: '1',
              name: u.emergencyContactName || 'Priya (Spouse)',
              relation: 'Emergency Contact',
              phone: u.emergencyContactPhone || '+91 87654 32109',
            },
            ...rest,
          ];
        });
      })
      .catch(() => {
        // Fallback to local state if offline
      });
    leakxApi
      .getRefill()
      .then((res) => {
        if (!active) return;
        setAutoBookingEnabled(Boolean(res.autoBookingEnabled));
        if (res.preferredProvider) setPreferredSupplier(res.preferredProvider);
        if (typeof res.reminderLeadDays === 'number') {
          setAdvanceNotice(`${res.reminderLeadDays} days`);
        }
      })
      .catch(() => {});
    leakxApi
      .getDevices()
      .then((res) => {
        if (!active || !res.devices) return;
        const connected = res.devices.filter((d) => d.isPaired && d.connectionState === 'Connected').length;
        setUserInfo((prev) => ({ ...prev, devicesConnected: connected }));
      })
      .catch(() => {});
    leakxApi
      .getUsage()
      .then((res) => {
        if (!active || !res.yearlySeries?.length) return;
        const latest = res.yearlySeries[res.yearlySeries.length - 1];
        setAnnualUsedKg(latest.consumedKg);
        setAnnualSpendInr(Math.round(latest.estimatedCostInr));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [effectiveEmail, userRole]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCall = (name: string, phone: string) => {
    showToast(`Calling ${name} (${phone})...`);
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([60, 40, 60]);
      } catch {}
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await leakxApi.updateProfile({
        email: editEmail || userInfo.email,
        name: editName,
        phone: editPhone,
        deliveryAddress: editAddress,
        kitchenLabel: editKitchenLabel,
        consumerNumber: editConsumerNumber,
        preferredProvider: editProvider,
        language: editLanguage,
        notificationPrefs: userInfo.notificationPrefs,
      });
      const u = res.user;
      setUserInfo((prev) => ({
        ...prev,
        fullName: u.name,
        email: u.email,
        phone: u.phone,
        address: u.deliveryAddress,
        kitchenLabel: u.kitchenLabel,
        consumerNumber: u.consumerNumber,
        preferredProvider: u.preferredProvider,
        language: u.language,
      }));
      setPreferredSupplier(u.preferredProvider);
      setIsEditUserModalOpen(false);
      showToast('Profile saved to LEAKX');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggleNotifPref = async (key: keyof UserProfile['notificationPrefs']) => {
    const nextPrefs = {
      ...userInfo.notificationPrefs,
      [key]: !userInfo.notificationPrefs[key],
    };
    setUserInfo((prev) => ({ ...prev, notificationPrefs: nextPrefs }));
    try {
      await leakxApi.updateProfile({
        email: userInfo.email,
        notificationPrefs: nextPrefs,
      });
      showToast('Notification preferences updated');
    } catch {
      showToast('Saved locally (sync pending)');
    }
  };

  const isManager = (userRole || userInfo.role) === 'manager';

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;

    const newContact: ContactItem = {
      id: Date.now().toString(),
      name: newContactName.trim(),
      relation: newContactRelation.trim() || 'Emergency',
      phone: newContactPhone.trim(),
    };

    setEmergencyContacts((prev) => [...prev, newContact]);
    setNewContactName('');
    setNewContactRelation('');
    setNewContactPhone('');
    setIsAddContactModalOpen(false);
    showToast(`Added ${newContact.name} to emergency contacts`);
  };

  return (
    <div className="flex-1 w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-fade-in border border-white/15 text-center">
          <Check size={14} className="text-[#0891B2] shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Unified Obsidian-Navy Header with Avatar & Identity */}
      <UnifiedHeader
        title="Profile"
        subtitle={`Premium Member · since ${userInfo.memberSince}`}
        onBack={onBack}
        rightSlot={
          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                title="Settings"
                aria-label="Settings"
              >
                <Settings size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditName(userInfo.fullName);
                setEditEmail(userInfo.email);
                setEditPhone(userInfo.phone);
                setEditAddress(userInfo.address);
                setEditKitchenLabel(userInfo.kitchenLabel);
                setEditConsumerNumber(userInfo.consumerNumber);
                setEditProvider(userInfo.preferredProvider);
                setEditLanguage(userInfo.language);
                setIsEditUserModalOpen(true);
              }}
              className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
              title="Edit profile"
              aria-label="Edit profile"
            >
              <Edit2 size={16} />
            </button>
          </div>
        }
      >
        <div className="space-y-2.5">
          <div className="flex items-center gap-3.5 bg-white/10 border border-white/15 rounded-2xl p-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0891B2] to-[#0E7490] text-white font-display font-bold text-lg flex items-center justify-center shrink-0 shadow-sm border border-white/25">
              {(userInfo.fullName.trim()[0] || 'A').toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-bold text-white tracking-tight truncate">
                {userInfo.fullName}
              </h2>
              <p className="text-[11px] text-[#0891B2] truncate">{userInfo.email}</p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 bg-black/25 border border-white/15 px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] text-white font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                <span>{userInfo.devicesConnected} devices connected</span>
              </div>
            </div>
          </div>

          {/* Profile Quick Annual Snapshot */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
              <p className="font-mono-tech text-xs font-bold text-white truncate">{annualUsedKg.toFixed(1)} kg</p>
              <p className="text-[9px] font-semibold text-cyan-200 truncate">Annual Used</p>
            </div>
            <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
              <p className="font-mono-tech text-xs font-bold text-white truncate">12 mo</p>
              <p className="text-[9px] font-semibold text-cyan-200 truncate">Logged</p>
            </div>
            <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
              <p className="font-mono-tech text-xs font-bold text-cyan-200 truncate">₹{annualSpendInr.toLocaleString('en-IN')}</p>
              <p className="text-[9px] font-medium text-white/80 truncate">Est. Spend</p>
            </div>
          </div>
        </div>
      </UnifiedHeader>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-4 no-scrollbar">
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
                  Fleet devices, leaks, bookings &amp; audit log
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-[#0891B2] shrink-0" />
          </button>
        )}

        {/* CARD 1: USER INFORMATION */}
        <div className="lx-card p-4 space-y-3.5">
          <h3 className="lx-section-title">User Information</h3>

          <div className="space-y-3.5">
            {/* FULL NAME */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-sky-600 flex items-center justify-center shrink-0">
                <User size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Full Name</p>
                <p className="text-xs font-bold text-[#091220] mt-0.5 break-words">
                  {userInfo.fullName}
                </p>
              </div>
            </div>

            {/* EMAIL */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-indigo-600 flex items-center justify-center shrink-0">
                <Mail size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Email</p>
                <p className="text-xs font-bold text-[#091220] mt-0.5 break-all">
                  {userInfo.email}
                </p>
              </div>
            </div>

            {/* PHONE */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-emerald-600 flex items-center justify-center shrink-0">
                <Phone size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Phone</p>
                <p className="font-mono-tech text-xs font-bold text-[#091220] mt-0.5 break-words">
                  {userInfo.phone}
                </p>
              </div>
            </div>

            {/* ADDRESS */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-rose-600 flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Delivery Address</p>
                <p className="text-xs font-bold text-[#091220] mt-0.5 break-words">
                  {userInfo.address}
                </p>
              </div>
            </div>

            {/* KITCHEN LABEL */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-amber-600 flex items-center justify-center shrink-0">
                <Home size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Kitchen Label</p>
                <p className="text-xs font-bold text-[#091220] mt-0.5 break-words">
                  {userInfo.kitchenLabel}
                </p>
              </div>
            </div>

            {/* CONSUMER NUMBER & PROVIDER */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-teal-600 flex items-center justify-center shrink-0">
                <Hash size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">LPG Consumer · Provider</p>
                <p className="font-mono-tech text-xs font-bold text-[#091220] mt-0.5 break-words">
                  {userInfo.consumerNumber} · <span className="font-body">{userInfo.preferredProvider}</span>
                </p>
              </div>
            </div>

            {/* LANGUAGE */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-violet-600 flex items-center justify-center shrink-0">
                <Globe size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="lx-label">Language</p>
                <p className="text-xs font-bold text-[#091220] mt-0.5">
                  {userInfo.language}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICATION PREFERENCES */}
        <div className="lx-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Bell size={16} className="text-amber-500 shrink-0" />
            <h3 className="lx-section-title">Notification Preferences</h3>
          </div>
          <div className="divide-y divide-slate-200/70">
            {(
              [
                { key: 'pushEnabled', label: 'Push Alerts' },
                { key: 'smsEnabled', label: 'SMS / GSM Alerts' },
                { key: 'inAppEnabled', label: 'In-App Notifications' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-2 py-2.5 text-[12px]">
                <span className="text-[#091220] font-medium truncate">{item.label}</span>
                <button
                  type="button"
                  onClick={() => handleToggleNotifPref(item.key)}
                  aria-label={`Toggle ${item.label}`}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                    userInfo.notificationPrefs[item.key] ? 'bg-[#0891B2]' : 'bg-[#091220]/10'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                      userInfo.notificationPrefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CARD 2: EMERGENCY CONTACTS */}
        <div className="lx-card p-4 space-y-3">
          <h3 className="lx-section-title">Emergency Contacts</h3>

          <div className="space-y-3">
            {emergencyContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-rose-600 flex items-center justify-center shrink-0">
                    <User size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                      {contact.name}
                    </h4>
                    <p className="font-mono-tech text-[11px] text-[#091220] mt-0.5 truncate">
                      {contact.relation} · {contact.phone}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCall(contact.name, contact.phone)}
                  className="w-10 h-10 rounded-2xl lx-icon-tile text-emerald-600 hover:brightness-95 flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0"
                  title={`Call ${contact.name}`}
                  aria-label={`Call ${contact.name}`}
                >
                  <PhoneCall size={16} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setIsAddContactModalOpen(true)}
              className="mt-1 w-full min-h-[44px] py-2.5 rounded-2xl border-2 border-dashed border-[#0891B2]/45 hover:border-[#0891B2] text-[#0891B2] hover:bg-[#0891B2]/10 flex items-center justify-center gap-1.5 font-display text-xs font-bold transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Contact</span>
            </button>
          </div>
        </div>

        {/* CARD 3: AUTO BOOKING */}
        <div className="lx-card p-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#091220]/20">
            <h3 className="lx-section-title">Auto Booking</h3>

            <button
              type="button"
              onClick={async () => {
                const next = !autoBookingEnabled;
                setAutoBookingEnabled(next);
                try {
                  await leakxApi.updateAutoBooking({ autoBookingEnabled: next });
                  showToast(next ? 'Auto Booking enabled' : 'Auto Booking disabled');
                } catch {
                  showToast('Saved locally (sync pending)');
                }
              }}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                autoBookingEnabled ? 'bg-[#0891B2]' : 'bg-[#091220]/10'
              }`}
              title="Toggle Auto Booking"
              aria-label="Toggle Auto Booking"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                  autoBookingEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="divide-y divide-slate-200/70">
            <div className="flex items-center justify-between py-2.5 text-[12px]">
              <span className="text-[#091220]">Preferred Supplier</span>
              <span className="font-display font-bold text-[#091220]">{preferredSupplier}</span>
            </div>

            <div className="flex items-center justify-between py-2.5 text-[12px]">
              <span className="text-[#091220]">Trigger Level</span>
              <span className="font-mono-tech font-bold text-[#091220]">{triggerLevel}</span>
            </div>

            <div className="flex items-center justify-between py-2.5 text-[12px]">
              <span className="text-[#091220]">Advance Notice</span>
              <span className="font-mono-tech font-bold text-[#091220]">{advanceNotice}</span>
            </div>

            <div className="flex items-center justify-between py-2.5 text-[12px]">
              <span className="text-[#091220]">Auto-confirm</span>
              <span className="font-display font-bold text-[#091220]">
                {autoBookingEnabled ? autoConfirm : 'Disabled'}
              </span>
            </div>
          </div>
        </div>

        {/* CARD 4: SUPPORT & PRIVACY */}
        <div className="lx-card p-4 space-y-2.5">
          <h3 className="lx-section-title">Support &amp; Privacy</h3>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setIsFaqModalOpen(true)}
              className="w-full flex items-center justify-between py-2.5 px-1.5 hover:bg-[#F2F5FA] rounded-2xl cursor-pointer transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-sky-600 flex items-center justify-center shrink-0">
                  <HelpCircle size={17} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                    Help &amp; FAQs
                  </h4>
                  <p className="text-[11px] text-[#091220] truncate">Common questions</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => showToast('Opening support mail: support@leakx.in')}
              className="w-full flex items-center justify-between py-2.5 px-1.5 hover:bg-[#F2F5FA] rounded-2xl cursor-pointer transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-emerald-600 flex items-center justify-center shrink-0">
                  <Mail size={17} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                    Contact Support
                  </h4>
                  <p className="text-[11px] text-[#091220] truncate">support@leakx.in</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="w-full flex items-center justify-between py-2.5 px-1.5 hover:bg-[#F2F5FA] rounded-2xl cursor-pointer transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-amber-600 flex items-center justify-center shrink-0">
                  <Shield size={17} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                    Privacy Policy
                  </h4>
                  <p className="text-[11px] text-[#091220] truncate">Data &amp; security</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => showToast('LEAKX v2.5.0 - Running latest build')}
              className="w-full flex items-center justify-between py-2.5 px-1.5 hover:bg-[#F2F5FA] rounded-2xl cursor-pointer transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-2xl lx-icon-tile text-indigo-600 flex items-center justify-center shrink-0">
                  <Info size={17} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                    App Version
                  </h4>
                  <p className="font-mono-tech text-[11px] text-[#091220] truncate">
                    v2.5.0 (latest)
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#091220] shrink-0" />
            </button>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <div className="pt-1 pb-2">
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full min-h-[46px] py-3 rounded-2xl lx-btn-secondary font-display font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
          >
            <LogOut size={17} className="text-red-600" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* EDIT USER INFO MODAL */}
      {/* ============================================================== */}
      {isEditUserModalOpen && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card rounded-[28px] p-5 w-full max-w-sm shadow-2xl animate-fade-in max-h-[85%] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-[#091220]/20">
              <h3 className="font-display text-base font-bold text-[#091220]">Edit User Profile</h3>
              <button
                type="button"
                onClick={() => setIsEditUserModalOpen(false)}
                aria-label="Close edit profile modal"
                className="w-8 h-8 rounded-full bg-[#F2F5FA] flex items-center justify-center text-[#091220] hover:bg-[#091220]/10 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3.5">
              <div>
                <label className="lx-label block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="lx-input"
                  required
                />
              </div>

              <div>
                <label className="lx-label block mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="lx-input"
                  required
                />
              </div>

              <div>
                <label className="lx-label block mb-1">Phone</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="lx-input font-mono-tech"
                  required
                />
              </div>

              <div>
                <label className="lx-label block mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="lx-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="lx-label block mb-1 truncate">Kitchen Label</label>
                  <input
                    type="text"
                    value={editKitchenLabel}
                    onChange={(e) => setEditKitchenLabel(e.target.value)}
                    className="lx-input min-w-0"
                  />
                </div>
                <div className="min-w-0">
                  <label className="lx-label block mb-1 truncate">Consumer Number</label>
                  <input
                    type="text"
                    value={editConsumerNumber}
                    onChange={(e) => setEditConsumerNumber(e.target.value)}
                    className="lx-input font-mono-tech min-w-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="lx-label block mb-1 truncate">Preferred Provider</label>
                  <select
                    value={editProvider}
                    onChange={(e) => setEditProvider(e.target.value as UserProfile['preferredProvider'])}
                    className="lx-input min-w-0"
                  >
                    <option value="Indane">Indane</option>
                    <option value="Bharatgas">Bharatgas</option>
                    <option value="HP Gas">HP Gas</option>
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="lx-label block mb-1 truncate">Language</label>
                  <select
                    value={editLanguage}
                    onChange={(e) => setEditLanguage(e.target.value as UserProfile['language'])}
                    className="lx-input min-w-0"
                  >
                    <option value="English">English</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Hindi">Hindi</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditUserModalOpen(false)}
                  className="lx-btn-secondary flex-1 py-2.5 text-xs cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="lx-btn-primary flex-1 py-2.5 text-xs cursor-pointer min-h-[44px] disabled:opacity-60"
                >
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD CONTACT MODAL */}
      {/* ============================================================== */}
      {isAddContactModalOpen && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card rounded-[28px] p-5 w-full max-w-sm shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-[#091220]/20">
              <h3 className="font-display text-base font-bold text-[#091220]">
                Add Emergency Contact
              </h3>
              <button
                type="button"
                onClick={() => setIsAddContactModalOpen(false)}
                aria-label="Close add contact modal"
                className="w-8 h-8 rounded-full bg-[#F2F5FA] flex items-center justify-center text-[#091220] hover:bg-[#091220]/10 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-3.5">
              <div>
                <label className="lx-label block mb-1">Contact Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul (Brother)"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="lx-input"
                  required
                />
              </div>

              <div>
                <label className="lx-label block mb-1">Relationship / Department</label>
                <input
                  type="text"
                  placeholder="e.g. Family / Neighbor / Emergency"
                  value={newContactRelation}
                  onChange={(e) => setNewContactRelation(e.target.value)}
                  className="lx-input"
                />
              </div>

              <div>
                <label className="lx-label block mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 00000"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="lx-input font-mono-tech"
                  required
                />
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddContactModalOpen(false)}
                  className="lx-btn-secondary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="lx-btn-primary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
                >
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PRIVACY POLICY MODAL */}
      {/* ============================================================== */}
      {isPrivacyModalOpen && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card rounded-[28px] p-5 w-full max-w-sm shadow-2xl animate-fade-in space-y-4 max-h-[80vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#091220]/20">
              <div className="flex items-center gap-2 text-[#0891B2] font-display font-bold">
                <Shield size={18} />
                <h3 className="text-base text-[#091220]">Privacy &amp; Security</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPrivacyModalOpen(false)}
                aria-label="Close privacy modal"
                className="w-8 h-8 rounded-full bg-[#F2F5FA] flex items-center justify-center text-[#091220] hover:bg-[#091220]/10 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-[12px] text-[#091220] leading-relaxed">
              <p>
                <strong className="text-[#091220]">End-to-End Encryption:</strong> All gas telemetry, valve lock commands, and emergency triggers are encrypted using AES-256 standards.
              </p>
              <p>
                <strong className="text-[#091220]">Emergency Contact Access:</strong> Automated SOS alerts and siren dispatches are shared only with your designated emergency contacts and local services.
              </p>
              <p>
                <strong className="text-[#091220]">Local Storage:</strong> Your device pairing tokens and sensor readings stay securely stored on your device.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(false)}
              className="lx-btn-primary w-full min-h-[44px] py-2.5 text-xs cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* HELP & FAQS MODAL */}
      {/* ============================================================== */}
      {isFaqModalOpen && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card rounded-[28px] p-5 w-full max-w-sm shadow-2xl animate-fade-in space-y-4 max-h-[80vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#091220]/20">
              <div className="flex items-center gap-2 text-[#0891B2] font-display font-bold">
                <HelpCircle size={18} />
                <h3 className="text-base text-[#091220]">Help &amp; FAQs</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFaqModalOpen(false)}
                aria-label="Close FAQs modal"
                className="w-8 h-8 rounded-full bg-[#F2F5FA] flex items-center justify-center text-[#091220] hover:bg-[#091220]/10 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-[12px] text-[#091220] leading-relaxed">
              <div>
                <h5 className="font-display font-bold text-[#091220]">
                  How does Auto Booking work?
                </h5>
                <p className="mt-0.5">
                  When gas level drops below your trigger level ({triggerLevel}), LEAKX notifies your preferred supplier ({preferredSupplier}) {advanceNotice} in advance.
                </p>
              </div>

              <div>
                <h5 className="font-display font-bold text-[#091220]">
                  What happens during a gas leak?
                </h5>
                <p className="mt-0.5">
                  The valve automatically cuts off gas flow, sounds the high-decibel alarm siren, and broadcasts SOS alerts to Priya and emergency responders.
                </p>
              </div>

              <div>
                <h5 className="font-display font-bold text-[#091220]">
                  How do I test the siren?
                </h5>
                <p className="mt-0.5">
                  Visit the Emergency tab and tap the glowing SOS button to test auditory and haptic alerts.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsFaqModalOpen(false)}
              className="lx-btn-primary w-full min-h-[44px] py-2.5 text-xs cursor-pointer"
            >
              Close FAQs
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* LOGOUT CONFIRMATION DIALOG */}
      {/* ============================================================== */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card rounded-[28px] p-6 w-full max-w-sm shadow-2xl animate-fade-in text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-red-600 border border-[#091220]/10 shadow-sm flex items-center justify-center mx-auto mb-3">
              <LogOut size={24} />
            </div>
            <h3 className="font-display text-base font-bold text-[#091220]">Logout from LEAKX?</h3>
            <p className="text-[12px] text-[#091220] mt-1 mb-5 leading-relaxed">
              You will need to sign in again to access live telemetry and remote valve controls.
            </p>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="lx-btn-secondary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  if (onLogout) {
                    onLogout();
                  } else {
                    showToast('Logged out successfully');
                  }
                }}
                className="flex-1 min-h-[44px] py-2.5 rounded-2xl bg-[#091220] hover:bg-[#08111E] text-white font-display text-xs font-bold shadow-sm cursor-pointer"
              >
                Confirm Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
