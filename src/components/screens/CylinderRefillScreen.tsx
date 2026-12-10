import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Cylinder,
  Flame,
  History,
  IndianRupee,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { DeviceStatus, RefillBooking } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface CylinderRefillScreenProps {
  deviceState: DeviceStatus;
  onBack: () => void;
  onRefillConfirmed?: () => void;
}

type ProviderName = 'Indane' | 'Bharatgas' | 'HP Gas';
type CategoryName = 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg';

interface ProviderOption {
  id: string;
  name: ProviderName;
  categories: Array<{ name: CategoryName; priceInr: number }>;
}

const DEFAULT_PROVIDERS: ProviderOption[] = [
  {
    id: 'indane',
    name: 'Indane',
    categories: [
      { name: 'Domestic 14.2 kg', priceInr: 903 },
      { name: 'Commercial 19 kg', priceInr: 1768 },
      { name: 'Mini 5 kg', priceInr: 342 },
    ],
  },
  {
    id: 'bharatgas',
    name: 'Bharatgas',
    categories: [
      { name: 'Domestic 14.2 kg', priceInr: 905 },
      { name: 'Commercial 19 kg', priceInr: 1772 },
      { name: 'Mini 5 kg', priceInr: 345 },
    ],
  },
  {
    id: 'hpgas',
    name: 'HP Gas',
    categories: [
      { name: 'Domestic 14.2 kg', priceInr: 902 },
      { name: 'Commercial 19 kg', priceInr: 1765 },
      { name: 'Mini 5 kg', priceInr: 340 },
    ],
  },
];

const LEAD_DAY_OPTIONS = [2, 3, 5, 7, 10];

export const CylinderRefillScreen: React.FC<CylinderRefillScreenProps> = ({
  deviceState,
  onBack,
  onRefillConfirmed,
}) => {
  const manualBookingRef = useRef<HTMLDivElement | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Prediction state
  const [prediction, setPrediction] = useState<{
    remainingKg: number;
    remainingPercent: number;
    estimatedRemainingDays: number | null;
    estimatedEmptyDate: string | null;
    dataBasisDays: number;
    isEstimate: boolean;
  }>({
    remainingKg: deviceState.gasRemainingKg,
    remainingPercent: deviceState.gasRemainingPercent,
    estimatedRemainingDays: deviceState.daysEstimated,
    estimatedEmptyDate: deviceState.estimatedEmptyDate,
    dataBasisDays: 14,
    isEstimate: true,
  });

  // Providers & booking form state
  const [providers, setProviders] = useState<ProviderOption[]>(DEFAULT_PROVIDERS);
  const [selectedProvider, setSelectedProvider] = useState<ProviderName>('Indane');
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('Domestic 14.2 kg');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [bookings, setBookings] = useState<RefillBooking[]>([]);

  // Modal & submission state
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [latestBookingRef, setLatestBookingRef] = useState<string | null>(null);

  // Optional Automatic Booking state (OFF by default)
  const [autoBookingEnabled, setAutoBookingEnabled] = useState(false);
  const [reminderLeadDays, setReminderLeadDays] = useState(5);
  const [isUpdatingAutoBooking, setIsUpdatingAutoBooking] = useState(false);

  // Low-gas prompt dismissal
  const [promptDismissed, setPromptDismissed] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const loadRefillData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [refillData, profileRes] = await Promise.all([
        leakxApi.getRefill(),
        leakxApi.getProfile().catch(() => null),
      ]);

      setPrediction(refillData.prediction);
      if (refillData.providers?.length) {
        setProviders(refillData.providers);
      }
      setSelectedProvider(refillData.preferredProvider || 'Indane');
      setSelectedCategory(refillData.preferredCategory || 'Domestic 14.2 kg');
      setAutoBookingEnabled(Boolean(refillData.autoBookingEnabled));
      setReminderLeadDays(refillData.reminderLeadDays || 5);
      setBookings(refillData.bookings || []);

      if (refillData.defaultConsumerNumber) {
        setConsumerNumber((prev) => prev || refillData.defaultConsumerNumber || '');
      }
      if (refillData.defaultDeliveryAddress) {
        setDeliveryAddress((prev) => prev || refillData.defaultDeliveryAddress || '');
      }
      if (profileRes?.user) {
        setConsumerNumber((prev) => prev || profileRes.user.consumerNumber || '');
        setDeliveryAddress((prev) => prev || profileRes.user.deliveryAddress || '');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load refill details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRefillData();
  }, []);

  const activeProviderObj = useMemo(
    () => providers.find((p) => p.name === selectedProvider) || providers[0],
    [providers, selectedProvider]
  );

  const verifiedPriceInr = useMemo(() => {
    const cat = activeProviderObj?.categories.find((c) => c.name === selectedCategory);
    return cat ? cat.priceInr : 903;
  }, [activeProviderObj, selectedCategory]);

  const isLowGas =
    prediction.remainingPercent <= 25 ||
    (prediction.estimatedRemainingDays !== null && prediction.estimatedRemainingDays <= reminderLeadDays);

  const handleOpenBookingConfirm = () => {
    setErrorMsg(null);
    if (!consumerNumber.trim()) {
      setErrorMsg('Please enter your LPG consumer number.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }
    setIsConfirmModalOpen(true);
  };

  const handleSubmitBooking = async () => {
    setIsSubmittingBooking(true);
    setErrorMsg(null);
    try {
      const res = await leakxApi.bookRefill({
        provider: selectedProvider,
        category: selectedCategory,
        priceInr: verifiedPriceInr,
        deliveryAddress: deliveryAddress.trim(),
        consumerNumber: consumerNumber.trim(),
        isAutoBooked: false,
      });

      setBookings((prev) => [res.booking, ...prev]);
      setLatestBookingRef(res.booking.referenceNumber);
      setIsConfirmModalOpen(false);
      showToast(`Refill booked! Ref: ${res.booking.referenceNumber}`);
      onRefillConfirmed?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to book refill');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleToggleAutoBooking = async (nextEnabled: boolean) => {
    setIsUpdatingAutoBooking(true);
    setErrorMsg(null);
    try {
      const res = await leakxApi.updateAutoBooking({
        autoBookingEnabled: nextEnabled,
        reminderLeadDays,
        preferredProvider: selectedProvider,
        preferredCategory: selectedCategory,
      });
      setAutoBookingEnabled(res.autoBookingEnabled);
      setReminderLeadDays(res.reminderLeadDays);
      showToast(`Automatic booking ${res.autoBookingEnabled ? 'enabled' : 'disabled'}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update automatic booking');
    } finally {
      setIsUpdatingAutoBooking(false);
    }
  };

  const handleChangeLeadDays = async (days: number) => {
    setReminderLeadDays(days);
    setIsUpdatingAutoBooking(true);
    setErrorMsg(null);
    try {
      const res = await leakxApi.updateAutoBooking({
        autoBookingEnabled,
        reminderLeadDays: days,
      });
      setReminderLeadDays(res.reminderLeadDays);
      showToast(`Reminder lead time set to ${res.reminderLeadDays} days`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update reminder lead days');
    } finally {
      setIsUpdatingAutoBooking(false);
    }
  };

  const getStatusBadgeClasses = (status: RefillBooking['status']) => {
    switch (status) {
      case 'Confirmed':
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Out for Delivery':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-[#EEF2F7] text-slate-900 select-none overflow-y-auto pb-10 no-scrollbar relative">
      {/* Top Header */}
      <div className="sticky top-0 z-20 surface-glass-light border-b border-white/80 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="surface-neu min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-slate-800 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-slate-900 leading-tight truncate">Cylinder Refill</h1>
            <p className="text-xs text-slate-600 truncate">Prediction, manual booking &amp; history</p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadRefillData}
          disabled={isLoading}
          aria-label="Refresh refill data"
          className="surface-neu min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-slate-700 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="mx-4 mt-3 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="min-w-0 break-words">{toastMsg}</span>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="mx-4 mt-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="min-w-0 break-words">{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-rose-700 shrink-0"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="px-4 pt-4 space-y-5">
        {/* Low-Gas Refill Prompt Banner */}
        {isLowGas && !promptDismissed && (
          <section
            aria-label="Low LPG refill prompt"
            className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-1">
                  Low Gas Alert
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  Your LPG cylinder is estimated to become empty on{' '}
                  {prediction.estimatedEmptyDate || 'soon'}. Would you like to book a refill now?
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  manualBookingRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 active:scale-95 transition whitespace-nowrap"
              >
                Book Now
              </button>
              <button
                type="button"
                onClick={() => handleToggleAutoBooking(true)}
                disabled={isUpdatingAutoBooking || autoBookingEnabled}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-200 text-amber-950 text-xs font-bold hover:bg-amber-300 active:scale-95 transition disabled:opacity-60 whitespace-nowrap"
              >
                Enable Auto Booking
              </button>
              <button
                type="button"
                onClick={() => setPromptDismissed(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-slate-800 text-xs font-bold hover:bg-amber-100/50 active:scale-95 transition whitespace-nowrap"
              >
                Not Now
              </button>
            </div>
          </section>
        )}

        {/* 1. Smart Refill Prediction Section */}
        <section className="surface-neu p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold text-slate-900 truncate">Smart Refill Prediction</h2>
                <p className="text-[11px] text-slate-600 truncate">
                  Data basis: {prediction.dataBasisDays} days
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200 shrink-0">
              Estimated
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="surface-neu-inset p-3 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1">
                <Flame className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span className="truncate">Remaining LPG</span>
              </div>
              <p className="font-mono-tech text-lg font-extrabold text-slate-900">
                {prediction.remainingKg.toFixed(2)} kg
              </p>
              <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                {Math.round(prediction.remainingPercent)}% remaining
              </p>
            </div>

            <div className="surface-neu-inset p-3 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1">
                <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="truncate">Days Left</span>
              </div>
              <p className="font-mono-tech text-base sm:text-lg font-extrabold text-slate-900 leading-tight break-words">
                {prediction.estimatedRemainingDays !== null
                  ? `${prediction.estimatedRemainingDays} days`
                  : 'Not enough data'}
              </p>
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5">Estimated</p>
            </div>
          </div>

          <div className="mt-3 surface-neu-inset p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="text-xs font-semibold text-slate-700">
                Estimated Empty Date
              </span>
            </div>
            <span className="font-mono-tech text-xs font-bold text-slate-900 whitespace-nowrap">
              {prediction.estimatedEmptyDate
                ? `${prediction.estimatedEmptyDate} (Est.)`
                : 'Not enough data'}
            </span>
          </div>
        </section>

        {/* 2. Manual Refill Booking Section (Prominent) */}
        <section
          ref={manualBookingRef}
          className="rounded-2xl bg-white border-2 border-slate-900/10 p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">Manual Refill Booking</h2>
                <p className="text-xs text-slate-600 truncate">Select provider, cylinder &amp; confirm</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 shrink-0 whitespace-nowrap">
              Primary
            </span>
          </div>

          {latestBookingRef && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div className="text-xs text-emerald-950 min-w-0">
                <span className="font-bold">Booking Submitted:</span> Reference{' '}
                <span className="font-mono font-bold break-all">{latestBookingRef}</span>
              </div>
            </div>
          )}

          {/* Provider Selection */}
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              LPG Provider
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Indane', 'Bharatgas', 'HP Gas'] as ProviderName[]).map((provider) => {
                const active = selectedProvider === provider;
                return (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => setSelectedProvider(provider)}
                    className={`min-h-[44px] px-2 py-2.5 rounded-xl text-xs font-bold border transition whitespace-nowrap flex items-center justify-center cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {provider}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cylinder Category Selection */}
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Cylinder Category
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {(['Domestic 14.2 kg', 'Commercial 19 kg', 'Mini 5 kg'] as CategoryName[]).map(
                (category) => {
                  const active = selectedCategory === category;
                  const catPrice =
                    activeProviderObj?.categories.find((c) => c.name === category)?.priceInr;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl text-left border transition flex items-center justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-sky-50 text-sky-950 border-sky-600 ring-1 ring-sky-600'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Cylinder className="w-4 h-4 shrink-0" />
                        <span className="text-sm font-bold truncate">{category}</span>
                      </span>
                      {catPrice !== undefined && (
                        <span className="font-mono-tech text-sm font-extrabold shrink-0 whitespace-nowrap">
                          ₹{catPrice}
                        </span>
                      )}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Verified Price Box */}
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-900">Verified Price (INR)</p>
                <p className="text-[11px] text-emerald-800 truncate">
                  {selectedProvider} • {selectedCategory}
                </p>
              </div>
            </div>
            <div className="flex items-center text-xl font-extrabold text-emerald-950 shrink-0 whitespace-nowrap">
              <IndianRupee className="w-4 h-4 shrink-0" />
              <span>{verifiedPriceInr}</span>
            </div>
          </div>

          {/* Consumer Number & Delivery Address */}
          <div className="space-y-3 mb-4">
            <div>
              <label
                htmlFor="refill-consumer-number"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Consumer Number
              </label>
              <input
                id="refill-consumer-number"
                type="text"
                value={consumerNumber}
                onChange={(e) => setConsumerNumber(e.target.value)}
                placeholder="Enter 17-digit LPG consumer number"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="refill-delivery-address"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Delivery Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <textarea
                  id="refill-delivery-address"
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter full delivery address"
                  className="w-full min-h-[60px] pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenBookingConfirm}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 active:scale-[0.99] transition shadow-sm"
          >
            Review &amp; Book Refill (₹{verifiedPriceInr})
          </button>
        </section>

        {/* Booking Reference & Status History */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-5 h-5 text-slate-700" />
            <h2 className="text-base font-bold text-slate-900">Booking Reference &amp; Status History</h2>
          </div>

          {bookings.length === 0 ? (
            <p className="text-sm text-slate-600 py-3 text-center bg-slate-50 rounded-xl border border-slate-200">
              No refill bookings yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-900 min-w-0 truncate">
                      Ref: {booking.referenceNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${getStatusBadgeClasses(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700">
                    <span className="font-semibold min-w-0 truncate">
                      {booking.provider} • {booking.category}
                    </span>
                    <span className="font-bold text-slate-900 shrink-0 whitespace-nowrap">₹{booking.priceInr}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600">
                    <span className="truncate">Consumer: {booking.consumerNumber}</span>
                    <span className="whitespace-nowrap">
                      {booking.isAutoBooked ? 'Auto-Booked' : 'Manual'} •{' '}
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {booking.status === 'Pending Provider Confirmation' && (
                    <div className="flex gap-2 pt-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await leakxApi.confirmRefillDelivery(booking.id);
                            setBookings((prev) => prev.map((b) => (b.id === booking.id ? res.booking : b)));
                            onRefillConfirmed?.();
                            showToast('Delivery confirmed & new cylinder cycle started');
                          } catch (err) {
                            setErrorMsg(err instanceof Error ? err.message : 'Failed to confirm delivery');
                          }
                        }}
                        className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Confirm Delivery
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await leakxApi.cancelRefillBooking(booking.id);
                            setBookings((prev) => prev.map((b) => (b.id === booking.id ? res.booking : b)));
                            showToast('Booking cancelled');
                          } catch (err) {
                            setErrorMsg(err instanceof Error ? err.message : 'Failed to cancel booking');
                          }
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Optional Automatic Booking Section (Clearly Separated, OFF by default) */}
        <section className="rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Optional Automatic Booking</h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800 shrink-0">
                  {autoBookingEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Off by default. Automatically schedules a refill when gas is predicted to run low.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoBookingEnabled}
              aria-label="Toggle automatic booking"
              disabled={isUpdatingAutoBooking}
              onClick={() => handleToggleAutoBooking(!autoBookingEnabled)}
              className={`min-w-[56px] min-h-[44px] px-1.5 rounded-full flex items-center transition-colors shrink-0 ${
                autoBookingEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
              } disabled:opacity-60`}
            >
              <span className="w-7 h-7 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          <div className="pt-3 border-t border-slate-300/80">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Reminder Lead Days
            </label>
            <div className="flex flex-wrap gap-2">
              {LEAD_DAY_OPTIONS.map((days) => {
                const active = reminderLeadDays === days;
                return (
                  <button
                    key={days}
                    type="button"
                    disabled={isUpdatingAutoBooking}
                    onClick={() => handleChangeLeadDays(days)}
                    className={`min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {days} days
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Booking Summary Confirmation Modal */}
      {isConfirmModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-summary-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="booking-summary-title" className="text-lg font-bold text-slate-900">
                Booking Summary Confirmation
              </h3>
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                aria-label="Close confirmation modal"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-600 shrink-0">Provider</span>
                <span className="font-bold text-slate-900 text-right">{selectedProvider}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-600 shrink-0">Cylinder Category</span>
                <span className="font-bold text-slate-900 text-right">{selectedCategory}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-600 shrink-0">Verified Price</span>
                <span className="font-extrabold text-emerald-700 text-right">₹{verifiedPriceInr}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-600 shrink-0">Consumer Number</span>
                <span className="font-mono font-bold text-slate-900 text-right min-w-0 break-all">{consumerNumber}</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-600 block mb-0.5">Delivery Address</span>
                <span className="font-semibold text-slate-900 break-words">{deliveryAddress}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={isSubmittingBooking}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitBooking}
                disabled={isSubmittingBooking}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition disabled:opacity-60"
              >
                {isSubmittingBooking ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
