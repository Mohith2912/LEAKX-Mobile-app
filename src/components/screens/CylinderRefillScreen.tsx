import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Cylinder,
  Flame,
  History,
  IndianRupee,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { DeviceStatus, RefillBooking } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedBellEmblem, SculptedSignalEmblem } from '../common/BrandIcons';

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
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Out for Delivery':
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Cancelled':
        return 'lx-badge-neutral';
      default:
        return 'lx-badge-neutral';
    }
  };

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Cylinder Refill"
        subtitle="Prediction, manual booking & history"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={loadRefillData}
            disabled={isLoading}
            aria-label="Refresh refill data"
            className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0 active:scale-95 transition-transform"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar pb-24">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="mx-4 mt-3 px-4 py-3 rounded-2xl bg-[#08111E] text-white text-[12px] font-medium flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="min-w-0 break-words">{toastMsg}</span>
          </div>
        )}

        {/* Error Banner */}
        {errorMsg && (
          <div className="mx-4 mt-3 px-4 py-3 rounded-2xl lx-alert-banner text-[12px] font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span className="min-w-0 break-words">{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#091220] shrink-0 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="px-4 pt-4 space-y-4">
          {/* Low-Gas Refill Prompt Banner */}
          {isLowGas && !promptDismissed && (
            <section
              aria-label="Low LPG refill prompt"
              className="lx-card border-l-4 border-l-[#0891B2] p-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                  <SculptedBellEmblem className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="lx-label text-[#0891B2] mb-0.5">Low Gas Alert</p>
                  <p className="text-[12px] font-medium text-[#091220] leading-snug">
                    Your cylinder is estimated to run empty on{' '}
                    <strong className="tabular-nums">{prediction.estimatedEmptyDate || 'soon'}</strong>. Would you like to book a refill now?
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#091220]/10 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    manualBookingRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="lx-btn-primary min-h-[42px] px-3.5 py-2 text-[12px] whitespace-nowrap cursor-pointer"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleAutoBooking(true)}
                  disabled={isUpdatingAutoBooking || autoBookingEnabled}
                  className="min-h-[42px] px-3.5 py-2 rounded-2xl lx-badge-neutral font-display text-[12px] font-bold hover:brightness-95 active:scale-95 transition disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  Enable Auto
                </button>
                <button
                  type="button"
                  onClick={() => setPromptDismissed(true)}
                  className="lx-btn-secondary min-h-[42px] px-3.5 py-2 text-[12px] whitespace-nowrap cursor-pointer"
                >
                  Not Now
                </button>
              </div>
            </section>
          )}

          {/* 1. Smart Refill Prediction Section */}
          <section className="lx-card overflow-hidden">
            <div className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-[#091220]/10">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                  <SculptedSignalEmblem className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-[14px] font-bold text-[#091220] truncate">
                    Refill Prediction
                  </h2>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate tabular-nums">
                    Based on {prediction.dataBasisDays} days of burn
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#0891B2] shrink-0 whitespace-nowrap">
                Estimated
              </span>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[#091220]/10">
              <div className="p-4 min-w-0">
                <div className="flex items-center gap-1.5 lx-label mb-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">Remaining LPG</span>
                </div>
                <p className="font-display tabular-nums text-[22px] font-bold text-[#091220] leading-tight">
                  {prediction.remainingKg.toFixed(2)} kg
                </p>
                <p className="tabular-nums text-[11px] font-semibold text-[#0891B2] mt-0.5 truncate">
                  {Math.round(prediction.remainingPercent)}% · Tare verified
                </p>
              </div>

              <div className="p-4 min-w-0">
                <div className="flex items-center gap-1.5 lx-label mb-1">
                  <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">Days Left</span>
                </div>
                <p className="font-display tabular-nums text-[22px] font-bold text-[#091220] leading-tight break-words">
                  {prediction.estimatedRemainingDays !== null
                    ? `${prediction.estimatedRemainingDays} days`
                    : '—'}
                </p>
                <p className="text-[11px] font-medium text-[#091220]/70 mt-0.5">
                  {prediction.estimatedRemainingDays !== null ? 'Estimated' : 'Not enough data'}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#091220]/10 bg-[#F9FBFD] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="text-[12px] font-semibold text-[#091220]">
                  Estimated Empty Date
                </span>
              </div>
              <span className="tabular-nums text-[13px] font-bold text-[#0891B2] whitespace-nowrap">
                {prediction.estimatedEmptyDate
                  ? `${prediction.estimatedEmptyDate}`
                  : 'Not enough data'}
              </span>
            </div>
          </section>

          {/* 2. Manual Refill Booking Section (Primary) */}
          <section ref={manualBookingRef} className="lx-card p-4">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#091220]/10">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-[#08111E] text-white flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-[14px] font-bold text-[#091220] truncate">
                    Manual Refill Booking
                  </h2>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                    Select provider, cylinder &amp; confirm
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#0891B2] shrink-0 whitespace-nowrap">
                Primary
              </span>
            </div>

            {latestBookingRef && (
              <div className="mb-4 px-3 py-2.5 rounded-xl bg-[#0891B2]/10 border border-[#0891B2]/30 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="text-[12px] text-[#091220] min-w-0">
                  <span className="font-bold">Booking Submitted:</span>{' '}
                  <span className="tabular-nums font-bold text-[#0891B2] break-all">{latestBookingRef}</span>
                </div>
              </div>
            )}

            {/* Provider Selection */}
            <div className="mb-4">
              <label className="lx-label block mb-2">LPG Provider</label>
              <div className="p-1 rounded-xl bg-[#EDF1F7] border border-[#091220]/8 grid grid-cols-3 gap-1">
                {(['Indane', 'Bharatgas', 'HP Gas'] as ProviderName[]).map((provider) => {
                  const active = selectedProvider === provider;
                  return (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setSelectedProvider(provider)}
                      className={`min-h-[40px] px-2 py-2 rounded-lg font-display text-[12px] font-bold whitespace-nowrap flex items-center justify-center cursor-pointer transition-all ${
                        active ? 'bg-[#08111E] text-white shadow-xs' : 'text-[#091220]/75 hover:text-[#091220]'
                      }`}
                    >
                      {provider}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cylinder Category Selection (Hairline Ledger List) */}
            <div className="mb-4">
              <label className="lx-label block mb-2">Cylinder Category</label>
              <div className="rounded-2xl border border-[#091220]/10 overflow-hidden divide-y divide-[#091220]/10">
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
                        className={`w-full min-h-[48px] px-3.5 py-2.5 text-left transition flex items-center justify-between gap-3 cursor-pointer ${
                          active ? 'bg-[#0891B2]/8 text-[#091220]' : 'bg-white text-[#091220] hover:bg-[#F9FBFD]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              active ? 'border-[#0891B2]' : 'border-[#091220]/25'
                            }`}
                          >
                            {active && <span className="w-2 h-2 rounded-full bg-[#0891B2]" />}
                          </span>
                          <Cylinder className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-display text-[13px] font-bold truncate">{category}</span>
                        </span>
                        {catPrice !== undefined && (
                          <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0 whitespace-nowrap">
                            ₹{catPrice}
                          </span>
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Verified Price Summary Strip */}
            <div className="mb-4 border-y border-[#091220]/10 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-[13px] font-bold text-[#091220]">Verified Price</p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                    {selectedProvider} · {selectedCategory}
                  </p>
                </div>
              </div>
              <div className="flex items-center font-display tabular-nums text-[22px] font-bold text-[#0891B2] shrink-0 whitespace-nowrap">
                <IndianRupee className="w-4 h-4 shrink-0" />
                <span>{verifiedPriceInr}</span>
              </div>
            </div>

            {/* Consumer Number & Delivery Address */}
            <div className="space-y-3 mb-4">
              <div>
                <label htmlFor="refill-consumer-number" className="lx-label block mb-1.5">
                  Consumer Number
                </label>
                <input
                  id="refill-consumer-number"
                  type="text"
                  value={consumerNumber}
                  onChange={(e) => setConsumerNumber(e.target.value)}
                  placeholder="Enter 17-digit LPG consumer number"
                  className="lx-input tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="refill-delivery-address" className="lx-label block mb-1.5">
                  Delivery Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-red-500 absolute left-3.5 top-3.5" />
                  <textarea
                    id="refill-delivery-address"
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter full delivery address"
                    className="lx-input min-h-[64px] pl-10 pr-3.5 py-2.5"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenBookingConfirm}
              className="lx-btn-primary w-full min-h-[48px] px-4 py-3 text-[13px] cursor-pointer"
            >
              Review &amp; Book Refill (<span className="tabular-nums">₹{verifiedPriceInr}</span>)
            </button>
          </section>

          {/* Booking Reference & Status History Ledger */}
          <section className="lx-card overflow-hidden">
            <div className="px-4 py-3 flex items-center gap-2 border-b border-[#091220]/10">
              <History className="w-4 h-4 text-indigo-600 shrink-0" />
              <h2 className="lx-section-title truncate">Booking Reference &amp; History</h2>
            </div>

            {bookings.length === 0 ? (
              <p className="text-[12px] font-medium text-[#091220]/70 py-5 px-4 text-center">
                No refill bookings recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#091220]/10">
                {bookings.map((booking) => (
                  <div key={booking.id} className="px-4 py-3.5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="tabular-nums text-[12px] font-bold text-[#091220] min-w-0 truncate">
                        Ref: {booking.referenceNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-display text-[10px] font-bold border whitespace-nowrap shrink-0 ${getStatusBadgeClasses(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#091220]">
                      <span className="font-semibold min-w-0 truncate">
                        {booking.provider} · {booking.category}
                      </span>
                      <span className="tabular-nums font-bold text-[#091220] shrink-0 whitespace-nowrap">
                        ₹{booking.priceInr}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-[#091220]/70">
                      <span className="tabular-nums truncate">Consumer: {booking.consumerNumber}</span>
                      <span className="whitespace-nowrap tabular-nums">
                        {booking.isAutoBooked ? 'Auto-Booked' : 'Manual'} ·{' '}
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {booking.status === 'Pending Provider Confirmation' && (
                      <div className="flex gap-2 pt-2">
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
                          className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#0891B2] text-white font-display text-[12px] font-bold cursor-pointer"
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
                          className="min-h-[38px] px-3 py-1.5 rounded-xl lx-badge-neutral font-display text-[12px] font-bold cursor-pointer"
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
          <section className="rounded-[20px] bg-white/70 p-4 border border-dashed border-[#091220]/25">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[14px] font-bold text-[#091220]">
                    Optional Automatic Booking
                  </h2>
                  <span className="text-[11px] font-bold text-[#0891B2] shrink-0">
                    {autoBookingEnabled ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-[12px] font-medium text-[#091220]/75 mt-0.5 leading-snug">
                  {autoBookingEnabled
                    ? `Enabled — auto-schedules a refill ${reminderLeadDays} days before predicted empty date.`
                    : 'Optional and off by default. Turn ON to auto-schedule a refill when gas runs low.'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={autoBookingEnabled}
                aria-label="Toggle automatic booking"
                disabled={isUpdatingAutoBooking}
                onClick={() => handleToggleAutoBooking(!autoBookingEnabled)}
                className={`min-w-[52px] min-h-[32px] px-1 rounded-full flex items-center transition-colors shrink-0 cursor-pointer ${
                  autoBookingEnabled ? 'bg-[#0891B2] justify-end' : 'bg-[#091220]/15 justify-start'
                } disabled:opacity-60`}
              >
                <span className="w-6 h-6 rounded-full bg-white shadow-xs block" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#091220]/10">
              <label className="lx-label block mb-2">Reminder Lead Days</label>
              <div className="grid grid-cols-5 gap-1.5">
                {LEAD_DAY_OPTIONS.map((days) => {
                  const active = reminderLeadDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      disabled={isUpdatingAutoBooking}
                      onClick={() => handleChangeLeadDays(days)}
                      className={`min-h-[40px] px-1 py-1.5 rounded-xl font-display text-[12px] font-bold tabular-nums whitespace-nowrap cursor-pointer transition-all ${
                        active ? 'bg-[#08111E] text-white' : 'bg-white border border-[#091220]/12 text-[#091220]'
                      }`}
                    >
                      {days}d
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Booking Summary Confirmation Modal (outside scroll container) */}
      {isConfirmModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-summary-title"
          className="absolute inset-0 z-50 bg-[#08111E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <div className="lx-card w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 id="booking-summary-title" className="font-display text-[15px] font-bold text-[#091220] truncate">
                Booking Summary Confirmation
              </h3>
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                aria-label="Close confirmation modal"
                className="lx-btn-secondary w-9 h-9 rounded-full flex items-center justify-center text-[#091220] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#091220]/10 border-y border-[#091220]/10 text-[12px]">
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-[#091220]/70 font-medium shrink-0">Provider</span>
                <span className="font-display font-bold text-[#091220] text-right">{selectedProvider}</span>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-[#091220]/70 font-medium shrink-0">Cylinder Category</span>
                <span className="font-display font-bold text-[#091220] text-right">{selectedCategory}</span>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-[#091220]/70 font-medium shrink-0">Verified Price</span>
                <span className="tabular-nums font-bold text-[#0891B2] text-right">₹{verifiedPriceInr}</span>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <span className="text-[#091220]/70 font-medium shrink-0">Consumer Number</span>
                <span className="tabular-nums font-bold text-[#091220] text-right min-w-0 break-all">{consumerNumber}</span>
              </div>
              <div className="py-2.5">
                <span className="text-[#091220]/70 font-medium block mb-0.5">Delivery Address</span>
                <span className="font-semibold text-[#091220] break-words">{deliveryAddress}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={isSubmittingBooking}
                className="lx-btn-secondary min-h-[48px] px-4 py-2.5 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitBooking}
                disabled={isSubmittingBooking}
                className="lx-btn-primary min-h-[48px] px-4 py-2.5 text-xs disabled:opacity-60 cursor-pointer"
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
