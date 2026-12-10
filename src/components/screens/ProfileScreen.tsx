import React, { useState, useEffect } from 'react';
import profileAvatarImg from '../../assets/images/regenerated_image_1790740497536.png';
import {
  ChevronLeft,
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
  Flame,
  Globe,
  Bell,
  Settings,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UserProfile } from '../../types';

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
    userEmail || (typeof window !== 'undefined' ? localStorage.getItem('leakx_user_email') || undefined : undefined);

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
      name: 'LEAKx Support',
      relation: '24/7 Support',
      phone: '1800-XXX-XXXX',
    },
    {
      id: '3',
      name: 'Fire Emergency',
      relation: 'Services',
      phone: '101',
    },
  ]);

  // Auto Booking state
  const [autoBookingEnabled, setAutoBookingEnabled] = useState(true);
  const [preferredSupplier, setPreferredSupplier] = useState('Indane');
  const [triggerLevel, setTriggerLevel] = useState('Below 20%');
  const [advanceNotice, setAdvanceNotice] = useState('3 days');
  const [autoConfirm, setAutoConfirm] = useState('Enabled');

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
    <div className="flex-1 w-full h-full min-h-0 bg-[#f4f7fc] text-slate-800 flex flex-col select-none relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center space-x-2 animate-fade-in border border-slate-700 text-center">
          <Check size={14} className="text-teal-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pb-24 no-scrollbar">
      {/* ============================================================== */}
      {/* TOP TEAL GRADIENT HEADER (Exact match for Screenshot 091840) */}
      {/* ============================================================== */}
      <div
        className="w-full text-white px-5 pt-3 pb-7 relative shrink-0 shadow-md"
        style={{
          background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 55%, #060B18 100%)',
        }}
      >
        {/* Top App Bar */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <button
            onClick={onBack}
            className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shrink-0"
            title="Go back"
            aria-label="Go back"
          >
            <ChevronLeft size={20} className="stroke-[2.5]" />
          </button>

          <h1 className="text-base font-bold text-white tracking-wide truncate min-w-0 px-2">Profile</h1>

          <div className="flex items-center space-x-2 shrink-0">
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95"
                title="Settings"
                aria-label="Settings"
              >
                <Settings size={16} />
              </button>
            )}
            <button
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
              className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95"
              title="Edit profile"
              aria-label="Edit profile"
            >
              <Edit2 size={16} />
            </button>
          </div>
        </div>

        {/* Center User Avatar & Identity */}
        <div className="flex flex-col items-center justify-center text-center relative z-10 pt-1">
          {/* Rounded White Box with LEAKX Logo Image */}
          <div className="w-24 h-24 rounded-3xl bg-white shadow-xl flex items-center justify-center p-2 mb-2.5 border border-white/40 overflow-hidden">
            <img
              src={profileAvatarImg}
              alt="LEAKX"
              className="w-full h-full object-contain select-none"
            />
          </div>

          {/* User Name */}
          <h2 className="text-xl font-bold text-white tracking-wide">
            {userInfo.fullName}
          </h2>

          {/* Subtitle */}
          <p className="text-xs text-teal-100/90 mt-0.5 font-normal">
            Premium Member · since {userInfo.memberSince}
          </p>

          {/* Status pill: 2 devices connected */}
          <div className="mt-2.5 inline-flex items-center space-x-1.5 bg-black/25 backdrop-blur-xs border border-white/20 px-3 py-1 rounded-full text-xs text-white font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
            <span>{userInfo.devicesConnected} devices connected</span>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-4 mt-4 relative z-20">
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
            className="w-full min-h-[48px] px-4 py-3.5 rounded-2xl bg-gradient-to-r from-[#070D1E] to-[#0f172a] border border-cyan-500/40 text-white shadow-md flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center">
                <ShieldAlert size={18} />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Operations Manager Console</p>
                <p className="text-[10px] text-cyan-200/80">
                  Fleet devices, leaks, bookings &amp; audit log
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-cyan-300" />
          </button>
        )}

        {/* ============================================================== */}
        {/* CARD 1: USER INFORMATION (Exact match for Screenshot 091840) */}
        {/* ============================================================== */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/80">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-4">
            User Information
          </h3>

          <div className="space-y-4">
            {/* FULL NAME */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <User size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  FULL NAME
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 break-words">
                  {userInfo.fullName}
                </p>
              </div>
            </div>

            {/* EMAIL */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <Mail size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  EMAIL
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 break-all">
                  {userInfo.email}
                </p>
              </div>
            </div>

            {/* PHONE */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <Phone size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  PHONE
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 font-mono break-words">
                  {userInfo.phone}
                </p>
              </div>
            </div>

            {/* ADDRESS */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  DELIVERY ADDRESS
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 break-words">
                  {userInfo.address}
                </p>
              </div>
            </div>

            {/* KITCHEN LABEL */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <Home size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  KITCHEN LABEL
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 break-words">
                  {userInfo.kitchenLabel}
                </p>
              </div>
            </div>

            {/* CONSUMER NUMBER & PROVIDER */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <Hash size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  LPG CONSUMER · PROVIDER
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 break-words">
                  {userInfo.consumerNumber} · {userInfo.preferredProvider}
                </p>
              </div>
            </div>

            {/* LANGUAGE */}
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                <Globe size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  LANGUAGE
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5">
                  {userInfo.language}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICATION PREFERENCES */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/80">
          <div className="flex items-center space-x-2 mb-3">
            <Bell size={16} className="text-[#008080]" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Notification Preferences
            </h3>
          </div>
          <div className="divide-y divide-slate-100/80">
            {(
              [
                { key: 'pushEnabled', label: 'Push Alerts' },
                { key: 'smsEnabled', label: 'SMS / GSM Alerts' },
                { key: 'inAppEnabled', label: 'In-App Notifications' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2.5 text-xs">
                <span className="text-slate-600 font-medium">{item.label}</span>
                <button
                  type="button"
                  onClick={() => handleToggleNotifPref(item.key)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                    userInfo.notificationPrefs[item.key] ? 'bg-[#008080]' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      userInfo.notificationPrefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* CARD 2: EMERGENCY CONTACTS (Exact match for Screenshot 091840) */}
        {/* ============================================================== */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/80">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-3">
            Emergency Contacts
          </h3>

          <div className="space-y-3.5">
            {emergencyContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                  {/* Soft red user icon */}
                  <div className="w-10 h-10 rounded-full bg-[#fee2e2]/60 text-rose-500 flex items-center justify-center shrink-0">
                    <User size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-900 truncate">
                      {contact.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {contact.relation} · {contact.phone}
                    </p>
                  </div>
                </div>

                {/* Green Call Action Button */}
                <button
                  onClick={() => handleCall(contact.name, contact.phone)}
                  className="w-11 h-11 rounded-full bg-[#e8fbf0] text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-2xs shrink-0"
                  title={`Call ${contact.name}`}
                  aria-label={`Call ${contact.name}`}
                >
                  <PhoneCall size={16} />
                </button>
              </div>
            ))}

            {/* + Add Contact Dashed Button */}
            <button
              onClick={() => setIsAddContactModalOpen(true)}
              className="mt-2 w-full py-2.5 rounded-2xl border-2 border-dashed border-[#80cbc4] hover:border-teal-500 text-[#008080] hover:bg-teal-50/50 flex items-center justify-center space-x-1.5 text-xs font-bold transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Contact</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* CARD 3: AUTO BOOKING (Exact match for Screenshot 091848) */}
        {/* ============================================================== */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/80">
          {/* Header with Switch */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100/80">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Auto Booking
            </h3>

            {/* Toggle Switch */}
            <button
              onClick={() => {
                const next = !autoBookingEnabled;
                setAutoBookingEnabled(next);
                showToast(next ? 'Auto Booking enabled' : 'Auto Booking disabled');
              }}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                autoBookingEnabled ? 'bg-[#008080]' : 'bg-slate-300'
              }`}
              title="Toggle Auto Booking"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  autoBookingEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="divide-y divide-slate-100/80">
            {/* Preferred Supplier */}
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500 font-normal">Preferred Supplier</span>
              <span className="font-bold text-slate-900">{preferredSupplier}</span>
            </div>

            {/* Trigger Level */}
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500 font-normal">Trigger Level</span>
              <span className="font-bold text-slate-900">{triggerLevel}</span>
            </div>

            {/* Advance Notice */}
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500 font-normal">Advance Notice</span>
              <span className="font-bold text-slate-900">{advanceNotice}</span>
            </div>

            {/* Auto-confirm */}
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500 font-normal">Auto-confirm</span>
              <span className="font-bold text-slate-900">
                {autoBookingEnabled ? autoConfirm : 'Disabled'}
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* CARD 4: SUPPORT & PRIVACY (Exact match for Screenshot 091848) */}
        {/* ============================================================== */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100/80">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-3">
            Support &amp; Privacy
          </h3>

          <div className="space-y-1">
            {/* Help & FAQs */}
            <div
              onClick={() => setIsFaqModalOpen(true)}
              className="flex items-center justify-between py-2.5 px-1 hover:bg-slate-50 rounded-2xl cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Help &amp; FAQs</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Common questions</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>

            {/* Contact Support */}
            <div
              onClick={() => showToast('Opening support mail: support@leakx.in')}
              className="flex items-center justify-between py-2.5 px-1 hover:bg-slate-50 rounded-2xl cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-[#e6f7f8] text-[#008080] flex items-center justify-center shrink-0">
                  <Mail size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Contact Support</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">support@leakx.in</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>

            {/* Privacy Policy */}
            <div
              onClick={() => setIsPrivacyModalOpen(true)}
              className="flex items-center justify-between py-2.5 px-1 hover:bg-slate-50 rounded-2xl cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Shield size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Privacy Policy</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Data &amp; security</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>

            {/* App Version */}
            <div
              onClick={() => showToast('LEAKX v2.5.0 - Running latest build')}
              className="flex items-center justify-between py-2.5 px-1 hover:bg-slate-50 rounded-2xl cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                  <Info size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">App Version</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">v2.5.0 (latest)</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* LOGOUT BUTTON (Exact match for Screenshot 091848) */}
        {/* ============================================================== */}
        <div className="pt-1 pb-4">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full py-3.5 rounded-2xl bg-[#fff1f2] border border-[#fecdd3] hover:bg-[#ffe4e6] text-[#e11d48] font-bold text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-98 shadow-xs"
          >
            <LogOut size={18} className="text-[#e11d48]" />
            <span>Logout</span>
          </button>
        </div>
      </div>
      </div>

      {/* ============================================================== */}
      {/* EDIT USER INFO MODAL */}
      {/* ============================================================== */}
      {isEditUserModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-sm shadow-2xl animate-fade-in border border-slate-100 max-h-[85%] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Edit User Profile</h3>
              <button
                onClick={() => setIsEditUserModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1 truncate">
                    Kitchen Label
                  </label>
                  <input
                    type="text"
                    value={editKitchenLabel}
                    onChange={(e) => setEditKitchenLabel(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  />
                </div>
                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1 truncate">
                    Consumer Number
                  </label>
                  <input
                    type="text"
                    value={editConsumerNumber}
                    onChange={(e) => setEditConsumerNumber(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1 truncate">
                    Preferred Provider
                  </label>
                  <select
                    value={editProvider}
                    onChange={(e) => setEditProvider(e.target.value as UserProfile['preferredProvider'])}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500 bg-white"
                  >
                    <option value="Indane">Indane</option>
                    <option value="Bharatgas">Bharatgas</option>
                    <option value="HP Gas">HP Gas</option>
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-slate-600 block mb-1 truncate">
                    Language
                  </label>
                  <select
                    value={editLanguage}
                    onChange={(e) => setEditLanguage(e.target.value as UserProfile['language'])}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500 bg-white"
                  >
                    <option value="English">English</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Hindi">Hindi</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditUserModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="flex-1 py-2.5 rounded-xl bg-[#008080] hover:bg-[#006666] text-white text-xs font-bold shadow-sm cursor-pointer min-h-[44px] disabled:opacity-60"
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
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-fade-in border border-slate-100">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Emergency Contact</h3>
              <button
                onClick={() => setIsAddContactModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul (Brother)"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Relationship / Department
                </label>
                <input
                  type="text"
                  placeholder="e.g. Family / Neighbor / Emergency"
                  value={newContactRelation}
                  onChange={(e) => setNewContactRelation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 00000"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddContactModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#008080] hover:bg-[#006666] text-white text-xs font-bold shadow-sm cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-fade-in border border-slate-100 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center space-x-2 text-purple-600 font-bold">
                <Shield size={18} />
                <h3 className="text-base text-slate-900">Privacy &amp; Security</h3>
              </div>
              <button
                onClick={() => setIsPrivacyModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong>End-to-End Encryption:</strong> All gas telemetry, valve lock commands, and emergency triggers are encrypted using AES-256 standards.
              </p>
              <p>
                <strong>Emergency Contact Access:</strong> Automated SOS alerts and siren dispatches are shared only with your designated emergency contacts and local services.
              </p>
              <p>
                <strong>Local Storage:</strong> Your device pairing tokens and sensor readings stay securely stored on your device.
              </p>
            </div>

            <button
              onClick={() => setIsPrivacyModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-fade-in border border-slate-100 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center space-x-2 text-blue-600 font-bold">
                <HelpCircle size={18} />
                <h3 className="text-base text-slate-900">Help &amp; FAQs</h3>
              </div>
              <button
                onClick={() => setIsFaqModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div>
                <h5 className="font-bold text-slate-900">How does Auto Booking work?</h5>
                <p className="mt-0.5 text-slate-500">
                  When gas level drops below your trigger level (20%), LEAKX notifies your preferred supplier (IndianOil) 3 days in advance.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-slate-900">What happens during a gas leak?</h5>
                <p className="mt-0.5 text-slate-500">
                  The valve automatically cuts off gas flow, sounds the high-decibel alarm siren, and broadcasts SOS alerts to Priya and emergency responders.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-slate-900">How do I test the siren?</h5>
                <p className="mt-0.5 text-slate-500">
                  Visit the Emergency tab and tap the glowing SOS button to test auditory and haptic alerts.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsFaqModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-fade-in border border-slate-100 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
              <LogOut size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Logout from LEAKX?</h3>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              You will need to sign in again to access live telemetry and remote valve controls.
            </p>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  if (onLogout) {
                    onLogout();
                  } else {
                    showToast('Logged out successfully');
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-sm cursor-pointer"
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
