import React, { useState, useEffect } from 'react';
import {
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
import { NotificationItem, NotificationCategoryType, Screen } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import {
  SculptedAlertEmblem,
  SculptedBellEmblem,
  SculptedBluetoothEmblem,
  SculptedSignalEmblem,
  SculptedValveEmblem,
} from '../common/BrandIcons';

interface NotificationsScreenProps {
  onBack: () => void;
  onEmergencyClick: () => void;
  onNavigate?: (screen: Screen) => void;
}

const CATEGORY_TABS: Array<{
  id: NotificationCategoryType;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'all', label: 'All', icon: <BellRing size={14} /> },
  { id: 'alerts', label: 'Gas Alerts', icon: <ShieldAlert size={14} /> },
  { id: 'refill', label: 'Refills', icon: <Truck size={14} /> },
  { id: 'maintenance', label: 'Maintenance', icon: <Wrench size={14} /> },
  { id: 'usage', label: 'Usage', icon: <TrendingUp size={14} /> },
  { id: 'device', label: 'Devices', icon: <Cpu size={14} /> },
];

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  onBack,
  onEmergencyClick,
  onNavigate,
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
    if (item.actionLabel === 'View Leak Log') {
      onNavigate?.('leak-history');
    } else if (item.actionType === 'leak_alert') {
      onEmergencyClick();
    } else if (item.actionType === 'refill') {
      onNavigate?.('cylinder-refill');
    } else if (item.actionType === 'battery' || item.actionType === 'connectivity') {
      onNavigate?.('remote-control');
    } else if (item.actionType === 'night_mode') {
      onNavigate?.('night-mode');
    } else if (item.actionType === 'usage') {
      onNavigate?.('usage');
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
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-red-200/80 flex items-center justify-center shrink-0 shadow-xs">
          <SculptedAlertEmblem className="w-8 h-8" />
        </div>
      );
    }
    if (item.categoryType === 'refill') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 flex items-center justify-center shrink-0 shadow-xs">
          <SculptedBellEmblem className="w-8 h-8" />
        </div>
      );
    }
    if (item.categoryType === 'device') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 flex items-center justify-center shrink-0 shadow-xs">
          <SculptedBluetoothEmblem className="w-8 h-8" />
        </div>
      );
    }
    if (item.categoryType === 'usage') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 flex items-center justify-center shrink-0 shadow-xs">
          <SculptedSignalEmblem className="w-8 h-8" />
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 flex items-center justify-center shrink-0 shadow-xs">
        <SculptedValveEmblem className="w-8 h-8" />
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
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      {/* Feedback Toast */}
      {actionFeedback && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl border border-white/15 flex items-center gap-2 text-center">
          <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
          <span className="break-words">{actionFeedback}</span>
        </div>
      )}

      {/* Unified Obsidian-Navy Header */}
      <UnifiedHeader
        title="Notifications"
        subtitle="Safety alerts, battery & refill updates"
        onBack={onBack}
        rightSlot={
          <div className="flex items-center gap-1.5 shrink-0">
            {unreadCount > 0 && (
              <span className="font-mono-tech px-2 py-0.5 rounded-full bg-[#091220] text-white text-[10px] font-bold shrink-0 whitespace-nowrap">
                {unreadCount}
              </span>
            )}
            <button
              type="button"
              onClick={() => setOnlyUnread((v) => !v)}
              aria-label="Toggle unread filter"
              className={`min-h-[40px] px-2.5 rounded-2xl text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                onlyUnread
                  ? 'bg-[#0891B2] text-white border border-[#0891B2]/35 shadow-sm'
                  : 'lx-header-btn'
              }`}
            >
              <Filter size={13} />
              <span>Unread</span>
            </button>

            <button
              type="button"
              onClick={markAllRead}
              aria-label="Mark all read"
              className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
            >
              <CheckCheck size={16} />
            </button>
          </div>
        }
      >
        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            const isAlertTab = tab.id === 'alerts';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl font-display text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? isAlertTab
                      ? 'bg-[#091220] text-white shadow-sm'
                      : 'bg-[#0891B2] text-white shadow-sm'
                    : 'bg-white/10 text-white/75 hover:bg-white/15 border border-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </UnifiedHeader>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-3.5 no-scrollbar">
        {/* Urgent Leak Spotlight Banner */}
        {criticalAlert && (
          <div className="lx-header-danger rounded-[22px] p-4 text-white">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldAlert size={18} className="text-red-400 shrink-0" />
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-white truncate">
                    Active Safety Alert
                  </span>
                </div>
                {criticalAlert.cutoffStatus && (
                  <span className="font-mono-tech px-2 py-0.5 rounded-full bg-[#0891B2]/25 border border-[#0891B2]/50 text-white text-[10px] font-bold shrink-0 whitespace-nowrap">
                    Cut-off: {criticalAlert.cutoffStatus}
                  </span>
                )}
              </div>
              <p className="text-[12px] text-white leading-relaxed">{criticalAlert.message}</p>
              <button
                type="button"
                onClick={onEmergencyClick}
                className="w-full min-h-[42px] rounded-xl bg-white text-[#091220] font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <span>Open Emergency SOS</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Notification List */}
        {displayNotifications.length === 0 ? (
          <div className="lx-card p-8 text-center space-y-2 mt-4">
            <BellRing size={28} className="mx-auto text-indigo-600" />
            <p className="font-display text-sm font-bold text-[#091220]">No notifications here</p>
            <p className="text-[12px] text-[#091220]">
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
                className={`lx-card p-4 space-y-2.5 cursor-pointer transition-opacity ${
                  !item.isRead
                    ? alert
                      ? 'border-[#091220]/20'
                      : 'border-[#0891B2]/35'
                    : 'opacity-90'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {getIconBadge(item)}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="font-display text-[13px] font-bold text-[#091220] leading-snug">
                          {item.title}
                        </h2>
                        {!item.isRead && (
                          <span className="px-2 py-0.5 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 text-[9px] font-bold shrink-0">
                            Unread
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                            alert
                              ? 'lx-badge-neutral'
                              : 'bg-[#F2F5FA] text-[#091220] border border-[#091220]/20'
                          }`}
                        >
                          {item.categoryLabel || item.category}
                        </span>
                      </div>
                      <p className="font-mono-tech text-[10px] text-[#091220] mt-0.5 truncate">
                        {item.time}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => removeNotification(item.id, e)}
                    aria-label="Dismiss notification"
                    className="w-8 h-8 rounded-full hover:bg-[#091220]/10 flex items-center justify-center text-[#091220] hover:text-[#091220] shrink-0 cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <p className="text-[12px] text-[#091220] leading-relaxed">{item.message}</p>

                {/* Metadata chips (Location, Device Source, Cut-Off Status) */}
                {(item.locationLabel || item.deviceSource || item.cutoffStatus) && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.locationLabel && (
                      <span className="lx-card-inset px-2.5 py-1 text-[10px] font-semibold text-[#091220] inline-flex items-center gap-1">
                        <MapPin size={11} className="text-red-500 shrink-0" />
                        <span>{item.locationLabel}</span>
                      </span>
                    )}
                    {item.deviceSource && (
                      <span className="lx-card-inset px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#091220]">
                        {item.deviceSource}
                      </span>
                    )}
                    {item.cutoffStatus && (
                      <span className="px-2.5 py-1 rounded-xl bg-[#0891B2]/10 border border-[#0891B2]/35 text-[#0891B2] text-[10px] font-bold">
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
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        alert
                          ? 'rounded-2xl bg-[#091220] hover:bg-[#08111E] text-white shadow-sm'
                          : 'lx-btn-secondary'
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
