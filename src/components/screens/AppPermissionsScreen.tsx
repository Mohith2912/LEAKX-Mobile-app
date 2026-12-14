import React, { useState } from 'react';
import { Shield, MapPin, Bluetooth, Bell, ArrowRight, Check, ChevronLeft, Sparkles } from 'lucide-react';

interface AppPermissionsScreenProps {
  onContinue: () => void;
  onBack?: () => void;
}

export const AppPermissionsScreen: React.FC<AppPermissionsScreenProps> = ({
  onContinue,
  onBack,
}) => {
  const [permissions, setPermissions] = useState({
    location: false,
    bluetooth: false,
    notifications: false,
  });

  const allowedCount = [
    permissions.location,
    permissions.bluetooth,
    permissions.notifications,
  ].filter(Boolean).length;
  const allAllowed = allowedCount === 3;

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allowAll = () => {
    setPermissions({ location: true, bluetooth: true, notifications: true });
  };

  const items: Array<{
    key: keyof typeof permissions;
    title: string;
    desc: string;
    Icon: typeof MapPin;
    tint: string;
  }> = [
    {
      key: 'location',
      title: 'Location Access',
      desc: 'Device discovery & regional gas supplier data',
      Icon: MapPin,
      tint: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/25',
    },
    {
      key: 'bluetooth',
      title: 'Bluetooth',
      desc: 'Required to detect and pair your LEAKX regulator & sensor',
      Icon: Bluetooth,
      tint: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/25',
    },
    {
      key: 'notifications',
      title: 'Notifications',
      desc: 'Instant safety alerts and gas leak shut-off warnings',
      Icon: Bell,
      tint: 'text-amber-300 bg-amber-500/15 border-amber-400/25',
    },
  ];

  return (
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-[#060B18] via-[#091326] to-[#0B172E] text-white flex flex-col select-none relative overflow-hidden">
      {/* Subtle Top Ambient Halo */}
      <div
        className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.16) 0%, rgba(37,99,235,0.06) 50%, rgba(6,11,24,0) 75%)',
        }}
      />

      {/* Top Nav Row */}
      <div className="px-4 pt-4 flex items-center justify-between z-10 shrink-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white cursor-pointer transition-all duration-150 active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
        ) : (
          <div className="w-9" />
        )}

        <span className="font-mono-tech text-[11px] font-semibold px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-cyan-200">
          {allowedCount}/3 Enabled
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pt-4 pb-4 flex flex-col z-10">
        {/* Centered Shield Hero */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 mb-3.5 ${
              allAllowed
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.28)]'
                : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
            }`}
          >
            <Shield size={28} strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-[22px] font-bold text-white tracking-tight">
            App Permissions
          </h1>
          <p className="text-[12px] text-slate-200/90 leading-relaxed mt-1 max-w-[280px]">
            Enable essential permissions for continuous LEAKX gas safety monitoring and cut-off protection.
          </p>
        </div>

        {/* Permission Glass Cards */}
        <div className="space-y-3">
          {items.map(({ key, title, desc, Icon, tint }) => {
            const granted = permissions[key];
            return (
              <div
                key={key}
                onClick={() => togglePermission(key)}
                className={`surface-glass-dark rounded-[20px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-all duration-250 ${
                  granted
                    ? '!border-emerald-400/45 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.25)]'
                    : 'hover:border-cyan-400/35'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-250 ${
                      granted ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300' : tint
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[13px] font-bold text-white truncate">
                      {title}
                    </h2>
                    <p className="text-[11px] text-slate-200/85 leading-snug mt-0.5">
                      {desc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePermission(key);
                  }}
                  className={`min-h-[34px] px-3.5 rounded-full text-[11px] font-display font-bold cursor-pointer transition-all duration-200 shrink-0 flex items-center gap-1 ${
                    granted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/60'
                      : 'bg-white/[0.06] text-cyan-200 border border-cyan-400/35 hover:bg-cyan-500/20'
                  }`}
                >
                  {granted ? (
                    <>
                      <Check size={12} strokeWidth={2.5} />
                      <span>Allowed</span>
                    </>
                  ) : (
                    <span>Allow</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {!allAllowed && (
          <button
            type="button"
            onClick={allowAll}
            className="mt-4 mx-auto inline-flex items-center gap-1.5 text-[11px] font-display font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer transition-colors"
          >
            <Sparkles size={13} />
            <span>Allow All Safety Permissions</span>
          </button>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="px-5 pb-6 pt-2 shrink-0 flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => allAllowed && onContinue()}
          disabled={!allAllowed}
          className={`w-full min-h-[50px] px-6 rounded-full font-display font-bold text-[14px] flex items-center justify-center gap-2 transition-all duration-250 ${
            allAllowed
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:brightness-110 active:scale-[0.985] text-white cursor-pointer shadow-[0_10px_28px_-6px_rgba(6,182,212,0.45)]'
              : 'bg-white/[0.06] border border-white/10 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>{allAllowed ? 'Continue' : `Continue (${allowedCount}/3 Allowed)`}</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <p className="text-[11px] text-center mt-2.5 text-slate-400">
          {allAllowed ? (
            <span className="text-emerald-300 font-semibold">
              All required permissions enabled
            </span>
          ) : (
            'Tap Allow on all 3 permissions to continue'
          )}
        </p>
      </div>
    </div>
  );
};
