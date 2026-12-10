import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  AlertTriangle,
  Flame,
  Battery,
  Truck,
  Wrench,
  TrendingUp,
  BellRing,
  Cpu,
  ShieldAlert,
  CheckCircle2,
  CheckCheck,
  Filter,
  MapPin,
  X,
  ArrowRight,
} from 'lucide-react';
import { sampleNotifications } from '../../data/mockData';
import { NotificationItem, NotificationCategoryType } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface NotificationsScreenProps {
  onBack: () => void;
  onEmergencyClick: () => void;
}

const CATEGORY_TABS: Array<{
  id: NotificationCategoryType;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'all', label: 'All', icon: <BellRing size={15} /> },
  { id: 'alerts', label: 'Gas Alerts', icon: <ShieldAlert size={15} /> },
  { id: 'refill', label: 'Refills', icon: <Truck size={15} /> },
  { id: 'maintenance', label: 'Maintenance', icon: <Wrench size={15} /> },
  { id: 'usage', label: 'Usage', icon: <TrendingUp size={15} /> },
  { id: 'device', label: 'Devices', icon: <Cpu size={15} /> },
];

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  onBack,
  onEmergencyClick,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(sampleNotifications);
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategoryType>('all');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    leakxApi
      .getNotifications()
      .then((res) => {
        if (res.notifications && res.notifications.length > 0) {
          setNotifications(res.notifications);
        }
      })
      .catch(() => {});
  }, []);

  const triggerFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 2600);
  };

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await leakxApi.markAllNotificationsRead();
    } catch {}
    triggerFeedback('All notifications marked as read');
  };

  const markOneRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    try {
      await leakxApi.markNotificationRead(id);
    } catch {}
  };

  const removeNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleNotificationAction = (item: NotificationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    markOneRead(item.id);
    if (item.actionType === 'leak_alert') {
      onEmergencyClick();
    } else if (item.actionType === 'refill') {
      triggerFeedback(`Refill action ready for ${item.title}`);
    } else if (item.actionType === 'battery') {
      triggerFeedback('Check device battery status in Dashboard');
    } else {
      triggerFeedback(`Updated ${item.title}`);
    }
  };

  const isAlertItem = (item: NotificationItem) =>
    item.categoryType === 'alerts' ||
    item.category === 'Critical' ||
    item.category === 'Urgent' ||
    item.actionType === 'leak_alert';

  const getIconBadge = (item: NotificationItem) => {
    if (isAlertItem(item)) {
      return (
        <div className="w-11 h-11 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <AlertTriangle size={20} />
        </div>
      );
    }
    if (item.categoryType === 'refill') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Flame size={20} />
        </div>
      );
    }
    if (item.categoryType === 'device') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          {item.title.toLowerCase().includes('battery') ? <Battery size={20} /> : <Cpu size={20} />}
        </div>
      );
    }
    if (item.categoryType === 'usage') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <TrendingUp size={20} />
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-2xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-sm">
        <Wrench size={19} />
      </div>
    );
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const criticalAlert = notifications.find((n) => isAlertItem(n) && !n.isRead);

  const displayNotifications = [...notifications]
    .filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.categoryType === selectedCategory;
      const matchesUnread = !onlyUnread || !item.isRead;
      return matchesCat && matchesUnread;
    })
    .sort((a, b) => {
      const aAlert = isAlertItem(a);
      const bAlert = isAlertItem(b);
      if (aAlert !== bAlert) return aAlert ? -1 : 1;
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return 0;
    });

  return (
    <div className="w-full h-full min-h-0 bg-[#EEF2F7] text-slate-900 flex flex-col select-none overflow-y-auto pb-10">
      {/* Feedback Toast */}
      {actionFeedback && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Frosted Glassmorphic Sticky Header */}
      <header className="sticky top-0 z-30 surface-glass-light border-b border-white/80 px-4 pt-3.5 pb-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="surface-neu min-w-[40px] min-h-[40px] rounded-2xl flex items-center justify-center text-slate-800 cursor-pointer shrink-0"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="font-display text-base font-bold text-slate-900 leading-tight truncate">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="font-mono-tech px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold shrink-0 whitespace-nowrap">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600 truncate">
                Safety alerts, battery &amp; refill updates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setOnlyUnread((v) => !v)}
              aria-label="Toggle unread filter"
              className={`min-h-[40px] px-3 rounded-2xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                onlyUnread
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'surface-neu text-slate-700'
              }`}
            >
              <Filter size={13} />
              <span>Unread</span>
            </button>

            <button
              type="button"
              onClick={markAllRead}
              aria-label="Mark all read"
              className="surface-neu min-w-[40px] min-h-[40px] rounded-2xl flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <CheckCheck size={16} />
            </button>
          </div>
        </div>

        {/* Claymorphic / Neumorphic Category Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            const isAlertTab = tab.id === 'alerts';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? isAlertTab
                      ? 'surface-clay bg-gradient-to-r from-red-600 to-rose-600 text-white'
                      : 'surface-clay-dark bg-slate-900 text-white'
                    : 'surface-neu text-slate-700'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="px-4 pt-4 space-y-3.5 flex-1">
        {/* Glassmorphic Urgent Leak Spotlight Banner */}
        {criticalAlert && (
          <div className="rounded-[26px] bg-gradient-to-br from-[#7F1D1D] to-[#991B1B] p-4 text-white shadow-lg border border-red-400/30">
            <div className="surface-glass-dark rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert size={18} className="text-red-300 shrink-0" />
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-red-100">
                    Active Safety Alert
                  </span>
                </div>
                {criticalAlert.cutoffStatus && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-300/40 text-emerald-200 text-[10px] font-bold">
                    Cut-off: {criticalAlert.cutoffStatus}
                  </span>
                )}
              </div>
              <p className="text-xs text-rose-50 leading-relaxed">{criticalAlert.message}</p>
              <button
                type="button"
                onClick={onEmergencyClick}
                className="w-full min-h-[42px] rounded-xl bg-white text-red-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <span>Open Emergency SOS</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Notification List (Neumorphic Cards) */}
        {displayNotifications.length === 0 ? (
          <div className="surface-neu p-8 text-center space-y-2 mt-4">
            <BellRing size={28} className="mx-auto text-slate-400" />
            <p className="font-display text-sm font-bold text-slate-800">No notifications here</p>
            <p className="text-xs text-slate-500">
              {onlyUnread ? 'All notifications in this category have been read.' : 'You are completely caught up.'}
            </p>
          </div>
        ) : (
          displayNotifications.map((item) => {
            const alert = isAlertItem(item);
            return (
              <article
                key={item.id}
                onClick={() => markOneRead(item.id)}
                className={`surface-neu p-4 space-y-2.5 cursor-pointer border ${
                  !item.isRead
                    ? alert
                      ? 'border-red-300'
                      : 'border-sky-300'
                    : 'border-transparent opacity-90'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {getIconBadge(item)}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-xs font-bold text-slate-900">
                          {item.title}
                        </h2>
                        {!item.isRead && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[9px] font-bold">
                            Unread
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            alert
                              ? 'bg-red-100 text-red-800'
                              : 'bg-slate-200/80 text-slate-700'
                          }`}
                        >
                          {item.categoryLabel || item.category}
                        </span>
                      </div>
                      <p className="font-mono-tech text-[10px] text-slate-500 mt-0.5">
                        {item.time}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => removeNotification(item.id, e)}
                    aria-label="Dismiss notification"
                    className="w-8 h-8 rounded-full hover:bg-slate-200/70 flex items-center justify-center text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{item.message}</p>

                {/* Metadata chips (Location, Device Source, Cut-Off Status) */}
                {(item.locationLabel || item.deviceSource || item.cutoffStatus) && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.locationLabel && (
                      <span className="surface-neu-inset px-2.5 py-1 text-[10px] font-semibold text-slate-700 inline-flex items-center gap-1">
                        <MapPin size={11} className="text-slate-500" />
                        {item.locationLabel}
                      </span>
                    )}
                    {item.deviceSource && (
                      <span className="surface-neu-inset px-2.5 py-1 text-[10px] font-semibold text-slate-700">
                        {item.deviceSource}
                      </span>
                    )}
                    {item.cutoffStatus && (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                        Cut-off: {item.cutoffStatus}
                      </span>
                    )}
                  </div>
                )}

                {item.actionLabel && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleNotificationAction(item, e)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        alert
                          ? 'surface-clay bg-red-600 text-white'
                          : 'surface-clay bg-white text-slate-900'
                      }`}
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
