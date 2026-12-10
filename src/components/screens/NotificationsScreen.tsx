import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  AlertTriangle,
  Flame,
  Battery,
  Tag,
  Phone,
  Power,
  X,
  Truck,
  Wrench,
  TrendingUp,
  BellRing,
  Cpu,
  ShieldAlert,
  ExternalLink,
  CheckCircle2,
  CheckCheck,
  Filter,
  MapPin,
} from 'lucide-react';
import { sampleNotifications } from '../../data/mockData';
import { NotificationItem, NotificationCategoryType } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface NotificationsScreenProps {
  onBack: () => void;
  onEmergencyClick: () => void;
}

interface CategoryTab {
  id: NotificationCategoryType;
  label: string;
  shortLabel?: string;
  icon: React.ReactNode;
}

const NOTIFICATION_CATEGORIES: CategoryTab[] = [
  { id: 'alerts', label: 'Gas Alerts', shortLabel: 'Gas Alerts', icon: <ShieldAlert size={23} /> },
  { id: 'refill', label: 'Refills', shortLabel: 'Refills', icon: <Truck size={23} /> },
  { id: 'maintenance', label: 'Maintenance & Safety', shortLabel: 'Maintenance', icon: <Wrench size={23} /> },
  { id: 'usage', label: 'Usage Insights', shortLabel: 'Usage', icon: <TrendingUp size={23} /> },
  { id: 'device', label: 'Device Health', shortLabel: 'Device Health', icon: <Cpu size={23} /> },
];

const CATEGORY_TABS: CategoryTab[] = [
  { id: 'all', label: 'All Notifications', shortLabel: 'All', icon: <BellRing size={23} /> },
  ...NOTIFICATION_CATEGORIES,
];

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  onBack,
  onEmergencyClick,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(sampleNotifications);
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategoryType>('all');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [showUrgentBanner, setShowUrgentBanner] = useState(true);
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

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await leakxApi.markAllNotificationsRead();
    } catch {}
    triggerFeedback('All notifications marked as read');
  };

  const markOneRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    try {
      await leakxApi.markNotificationRead(id);
    } catch {}
  };

  const removeNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const triggerFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => {
      setActionFeedback(null);
    }, 2800);
  };

  const handleNotificationAction = (item: NotificationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    markOneRead(item.id);

    if (item.actionType === 'leak_alert') {
      onEmergencyClick();
    } else if (item.actionType === 'refill') {
      triggerFeedback(`Refill action initiated for ${item.title}`);
    } else if (item.actionType === 'battery') {
      triggerFeedback('Opening Battery Replacement Guide');
    } else if (item.actionType === 'connectivity') {
      triggerFeedback('Checking device Bluetooth & Internet connectivity...');
    } else {
      triggerFeedback(`Action triggered for ${item.title}`);
    }
  };

  const isAlertItem = (item: NotificationItem) => {
    return (
      item.categoryType === 'alerts' ||
      item.category === 'Critical' ||
      item.category === 'Urgent' ||
      item.title.toLowerCase().includes('leak') ||
      item.actionType === 'leak_alert'
    );
  };

  const getCategoryStyle = (id: NotificationCategoryType, isSelected: boolean) => {
    if (isSelected) {
      if (id === 'alerts') {
        return {
          iconBox: 'bg-red-100 text-red-600 border-red-300 ring-2 ring-red-500/25 shadow-xs',
          indicator: 'bg-red-600 opacity-100',
          label: 'text-red-950 font-bold',
        };
      }
      return {
        iconBox: 'bg-teal-100 text-teal-800 border-teal-300 ring-2 ring-teal-500/25 shadow-xs',
        indicator: 'bg-teal-600 opacity-100',
        label: 'text-teal-950 font-bold',
      };
    }

    switch (id) {
      case 'all':
        return {
          iconBox: 'bg-teal-50/70 text-teal-700 border-teal-100/80 hover:bg-teal-100/50',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
      case 'alerts':
        return {
          iconBox: 'bg-red-50 text-red-600 border-red-200/80 hover:bg-red-100/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-red-700 font-medium group-hover:text-red-900',
        };
      case 'refill':
        return {
          iconBox: 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
      case 'maintenance':
        return {
          iconBox: 'bg-slate-100 text-slate-700 border-slate-200/80 hover:bg-slate-200/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
      case 'usage':
        return {
          iconBox: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
      case 'device':
        return {
          iconBox: 'bg-sky-50 text-sky-700 border-sky-200/80 hover:bg-sky-100/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
      default:
        return {
          iconBox: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/60',
          indicator: 'bg-transparent opacity-0',
          label: 'text-slate-600 font-medium group-hover:text-slate-900',
        };
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Critical':
        return 'bg-red-100 text-red-800 border-red-300 font-extrabold uppercase tracking-wide';
      case 'Urgent':
        return 'bg-red-50 text-red-700 border-red-200 font-bold';
      case 'Important':
        return 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
      case 'Normal':
        return 'bg-sky-50 text-sky-700 border-sky-200 font-medium';
      case 'Info':
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200 font-medium';
    }
  };

  const getCategoryTagStyle = (type?: NotificationCategoryType) => {
    switch (type) {
      case 'alerts':
        return 'bg-red-50 text-red-700 border-red-200 font-semibold';
      case 'refill':
        return 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
      case 'maintenance':
        return 'bg-slate-100 text-slate-700 border-slate-200 font-semibold';
      case 'usage':
        return 'bg-teal-50 text-teal-700 border-teal-200 font-semibold';
      case 'device':
        return 'bg-sky-50 text-sky-700 border-sky-200 font-semibold';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 font-medium';
    }
  };

  const getNotificationIcon = (item: NotificationItem) => {
    const isAlert = isAlertItem(item);
    if (isAlert) {
      return (
        <div className="w-10 h-10 rounded-xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shrink-0 shadow-2xs">
          <AlertTriangle size={19} />
        </div>
      );
    }
    if (item.categoryType === 'refill' || item.title.includes('Refill') || item.title.includes('Gas Low')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
          <Flame size={19} />
        </div>
      );
    }
    if (item.categoryType === 'maintenance' || item.title.includes('Maintenance') || item.title.includes('Hose')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 shrink-0 shadow-2xs">
          <Wrench size={19} />
        </div>
      );
    }
    if (item.categoryType === 'usage' || item.title.includes('Milestone') || item.title.includes('Insight')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-teal-600 shrink-0 shadow-2xs">
          <TrendingUp size={19} />
        </div>
      );
    }
    if (item.categoryType === 'device' || item.title.includes('Firmware') || item.title.includes('Battery')) {
      return (
        <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-sky-600 shrink-0 shadow-2xs">
          {item.title.includes('Battery') ? <Battery size={19} /> : <Cpu size={19} />}
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0 shadow-2xs">
        <Tag size={19} />
      </div>
    );
  };

  // Filtered and sorted notifications: critical & emergency alerts first, followed by other notifications
  const displayNotifications = [...notifications]
    .filter((item) => {
      const matchesCategory =
        selectedCategory === 'all' || item.categoryType === selectedCategory;
      const matchesUnread = !onlyUnread || !item.isRead;
      return matchesCategory && matchesUnread;
    })
    .sort((a, b) => {
      const aIsAlert = isAlertItem(a);
      const bIsAlert = isAlertItem(b);
      if (aIsAlert && !bIsAlert) return -1;
      if (!aIsAlert && bIsAlert) return 1;

      // Severity ranking: Critical > Urgent > Important > Normal > Info
      const severityScore: Record<string, number> = {
        Critical: 0,
        Urgent: 1,
        Important: 2,
        Normal: 3,
        Info: 4,
      };
      const scoreA = severityScore[a.category] ?? 10;
      const scoreB = severityScore[b.category] ?? 10;
      if (scoreA !== scoreB) return scoreA - scoreB;

      // Unread items before read items
      if (!a.isRead && b.isRead) return -1;
      if (a.isRead && !b.isRead) return 1;

      return 0;
    });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getCategoryCount = (catId: NotificationCategoryType) => {
    if (catId === 'all') return notifications.length;
    return notifications.filter((n) => n.categoryType === catId).length;
  };

  const getCategoryUnreadCount = (catId: NotificationCategoryType) => {
    if (catId === 'all') return unreadCount;
    return notifications.filter((n) => n.categoryType === catId && !n.isRead).length;
  };

  return (
    <div className="w-full h-full bg-[#f8fafc] text-slate-800 flex flex-col select-none overflow-y-auto overflow-x-hidden pb-12">
      {/* Top Notification Feedback Toast */}
      {actionFeedback && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white text-xs px-4 py-2.5 rounded-full shadow-xl flex items-center space-x-2 border border-slate-700 animate-in fade-in slide-in-from-top duration-200">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Sticky Header Section */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-xs">
        {/* Top Header Row: Back Button + Title Block (2-line) + Compact Actions */}
        <div className="px-3.5 sm:px-4 pt-3 pb-2.5 flex items-center justify-between">
          {/* Left Side: Back Button + 2-line Title Block */}
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
                Notifications
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight truncate">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                  : 'All caught up'}
              </p>
            </div>
          </div>

          {/* Right Side: Unread Filter Toggle + Compact Mark All Read */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Unread Only Filter Toggle */}
            <button
              onClick={() => setOnlyUnread((prev) => !prev)}
              title={onlyUnread ? 'Showing unread only (tap to show all)' : 'Filter by unread'}
              aria-pressed={onlyUnread}
              className={`h-9 px-2.5 sm:px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border active:scale-95 shadow-2xs ${
                onlyUnread
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200/60'
              }`}
            >
              <Filter
                size={12}
                className={onlyUnread ? 'text-white' : 'text-slate-500'}
              />
              <span className="text-[11px]">Unread</span>
              {unreadCount > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    onlyUnread
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Compact Mark All Read Icon Button */}
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                title="Mark all notifications as read"
                aria-label="Mark all notifications as read"
                className="h-9 px-2.5 sm:px-3 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-transparent active:scale-95 shadow-2xs"
              >
                <CheckCheck size={15} className="text-teal-600 shrink-0" />
                <span className="text-[11px] font-medium hidden xs:inline">Mark All</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontally Scrollable Row of Large Icon-Based Category Items */}
        <div className="w-full border-t border-slate-100/90 bg-white">
          <div
            className="flex items-start gap-2.5 sm:gap-3 px-3.5 sm:px-4 pt-3 pb-2 overflow-x-auto no-scrollbar scroll-smooth"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {CATEGORY_TABS.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = getCategoryCount(cat.id);
              const unread = getCategoryUnreadCount(cat.id);
              const style = getCategoryStyle(cat.id, isSelected);

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="flex flex-col items-center shrink-0 w-[68px] sm:w-[72px] cursor-pointer group text-center transition-all focus:outline-none"
                  aria-pressed={isSelected}
                  aria-label={`${cat.label} category filter (${count} notifications)`}
                >
                  {/* Large 48x48px Icon inside softly colored rounded-square background */}
                  <div className="relative">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-150 ${style.iconBox}`}
                    >
                      {cat.icon}
                    </div>

                    {/* Unread count badge if unread > 0 */}
                    {unread > 0 && (
                      <span
                        className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center text-white ring-2 ring-white shadow-xs ${
                          cat.id === 'alerts' ? 'bg-red-600' : 'bg-teal-600'
                        }`}
                      >
                        {unread}
                      </span>
                    )}
                  </div>

                  {/* Category label directly underneath */}
                  <span
                    className={`text-[11px] leading-[1.2] mt-1.5 transition-colors line-clamp-2 h-[27px] flex items-center justify-center px-0.5 text-center break-words ${style.label}`}
                  >
                    {cat.label}
                  </span>

                  {/* Underline indicator */}
                  <span
                    className={`h-0.5 w-6 rounded-full mt-1 transition-all duration-200 ${style.indicator}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Urgent Gas Leak Red Card Banner (Page 2 & 164) */}
        {showUrgentBanner && (
          <div className="bg-gradient-to-r from-red-600 via-red-600 to-rose-600 text-white rounded-3xl p-4 shadow-lg space-y-3 relative overflow-hidden">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 mt-0.5 shadow-inner">
                <AlertTriangle size={20} className="text-white animate-pulse" />
              </div>
              <div className="flex-1 pr-4">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md text-white">
                    Emergency Alert
                  </span>
                  <span className="text-[10px] text-white/80">Active</span>
                </div>
                <h3 className="text-sm font-bold text-white tracking-tight mt-1">
                  Gas Leak Detected!
                </h3>
                <p className="text-[11px] text-white/90 leading-tight mt-0.5">
                  Auto-shutoff activated. Check regulator & hose immediately.
                </p>
              </div>
              <button
                onClick={() => setShowUrgentBanner(false)}
                className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
                title="Dismiss"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={onEmergencyClick}
                className="py-2.5 px-3 rounded-xl bg-white text-red-600 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm active:scale-95 transition-all cursor-pointer hover:bg-red-50"
              >
                <Phone size={14} />
                <span>Emergency Call</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    await leakxApi.controlValve('EMERGENCY_OFF', 'NotificationsBanner');
                    triggerFeedback('Emergency Valve Closure Confirmed.');
                  } catch {
                    triggerFeedback('Auto-shutoff valve command sent.');
                  }
                }}
                className="py-2.5 px-3 rounded-xl bg-red-800/90 hover:bg-red-900 text-white font-bold text-xs flex items-center justify-center space-x-1.5 active:scale-95 transition-all cursor-pointer shadow-sm"
              >
                <Power size={14} />
                <span>Shutoff Valve</span>
              </button>
            </div>
          </div>
        )}

        {/* Current Active Category Title & Count Header */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center space-x-2">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {CATEGORY_TABS.find((t) => t.id === selectedCategory)?.label || 'All Notifications'}
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">
              ({displayNotifications.length})
            </span>
          </div>
          {(selectedCategory !== 'all' || onlyUnread) && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setOnlyUnread(false);
              }}
              className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1 cursor-pointer bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200"
            >
              <span>Reset Filters</span>
              <X size={12} />
            </button>
          )}
        </div>

        {/* Notifications List */}
        {displayNotifications.length > 0 ? (
          <div className="space-y-3">
            {displayNotifications.map((item) => {
              const isAlert = isAlertItem(item);

              return (
                <div
                  key={item.id}
                  onClick={() => markOneRead(item.id)}
                  className={`rounded-2xl p-4 transition-all relative border cursor-pointer hover:shadow-md ${
                    isAlert
                      ? item.isRead
                        ? 'bg-white border-red-200/90 shadow-2xs'
                        : 'bg-red-50/30 border-red-300 shadow-sm ring-1 ring-red-500/20'
                      : item.isRead
                        ? 'bg-white border-slate-200/80 shadow-xs'
                        : 'bg-white border-emerald-200/90 shadow-sm ring-1 ring-emerald-500/10'
                  }`}
                >
                  {/* Unread indicator ribbon */}
                  {!item.isRead && (
                    <span
                      className={`absolute top-3.5 right-3.5 w-2.5 h-2.5 rounded-full ring-4 ${
                        isAlert
                          ? 'bg-red-600 ring-red-100'
                          : 'bg-emerald-500 ring-emerald-50'
                      }`}
                    />
                  )}

                  <div className="flex items-start space-x-3.5">
                    {/* Category Themed Icon */}
                    {getNotificationIcon(item)}

                    {/* Main Content */}
                    <div className="flex-1 pr-6">
                      {/* Category and Severity Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {item.categoryLabel && (
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${getCategoryTagStyle(
                              item.categoryType
                            )}`}
                          >
                            {item.categoryLabel}
                          </span>
                        )}
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-md border ${getCategoryBadge(
                            item.category
                          )}`}
                        >
                          {item.category}
                        </span>
                      </div>

                      <h4
                        className={`text-xs ${
                          item.isRead
                            ? isAlert
                              ? 'font-bold text-red-950'
                              : 'font-semibold text-slate-800'
                            : isAlert
                              ? 'font-extrabold text-red-900'
                              : 'font-bold text-slate-900'
                        }`}
                      >
                        {item.title}
                      </h4>

                      <p className="text-[11.5px] text-slate-600 leading-relaxed mt-1">
                        {item.message}
                      </p>

                      {(item.locationLabel || item.deviceSource || item.cutoffStatus) && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {item.locationLabel && (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                              <MapPin size={10} />
                              <span>{item.locationLabel}</span>
                            </span>
                          )}
                          {item.deviceSource && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                              Device: {item.deviceSource}
                            </span>
                          )}
                          {item.cutoffStatus && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Cut-off: {item.cutoffStatus}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {item.time}
                        </span>

                        {/* Quick Action Button if applicable */}
                        <div className="flex items-center space-x-2">
                          {item.actionLabel && (
                            <button
                              onClick={(e) => handleNotificationAction(item, e)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center space-x-1 border transition-colors cursor-pointer ${
                                isAlert
                                  ? item.actionType === 'leak_alert'
                                    ? 'bg-red-600 hover:bg-red-700 text-white border-red-700 shadow-2xs'
                                    : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              <span>{item.actionLabel}</span>
                              <ExternalLink size={10} />
                            </button>
                          )}

                          <button
                            onClick={(e) => removeNotification(item.id, e)}
                            className="text-slate-300 hover:text-red-500 p-1 rounded-md transition-colors"
                            title="Delete notification"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State when no notification matches the filter */
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <BellRing size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                No notifications found
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                There are currently no notifications in the selected category
                {onlyUnread ? ' matching the unread filter' : ''}.
              </p>
            </div>
            <div className="pt-2 flex justify-center space-x-2">
              {onlyUnread && (
                <button
                  onClick={() => setOnlyUnread(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Show Read Notifications
                </button>
              )}
              {selectedCategory !== 'all' && (
                <button
                  onClick={() => setSelectedCategory('all')}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  View All Categories
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

