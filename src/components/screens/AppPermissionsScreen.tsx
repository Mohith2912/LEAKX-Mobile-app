import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  SculptedShieldEmblem,
  SculptedLocationEmblem,
  SculptedBluetoothEmblem,
  SculptedBellEmblem,
} from '../common/BrandIcons';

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
    Emblem: React.FC<{ className?: string }>;
  }> = [
    {
      key: 'location',
      title: 'Location Access',
      desc: 'Device discovery & regional gas supplier data',
      Emblem: SculptedLocationEmblem,
    },
    {
      key: 'bluetooth',
      title: 'Bluetooth',
      desc: 'Required to detect and pair your LEAKX regulator & sensor',
      Emblem: SculptedBluetoothEmblem,
    },
    {
      key: 'notifications',
      title: 'Notifications',
      desc: 'Instant safety alerts and gas leak shut-off warnings',
      Emblem: SculptedBellEmblem,
    },
  ];

  return (
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-[#060B18] via-[#08111E] to-[#0B172A] text-white flex flex-col select-none relative overflow-hidden">
      {/* Subtle Top Ambient Halo */}
      <div
        className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(8,145,178,0.18) 0%, rgba(8,145,178,0.05) 50%, rgba(8,17,30,0) 75%)',
        }}
      />

      {/* Top Nav Row */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between z-20 shrink-0 bg-[#060B18]/85 backdrop-blur-md border-b border-white/[0.06]">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="lx-header-btn w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <ArrowLeft size={19} />
          </button>
        ) : (
          <div className="w-9" />
        )}

        <span className="font-mono-tech text-[11px] font-semibold px-3 py-1 rounded-full bg-white/[0.06] border border-[#0891B2]/40 text-[#0891B2]">
          {allowedCount}/3 Enabled
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-5 pt-4 pb-4 flex flex-col z-10">
        {/* Centered Sculpted Shield Hero */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 mb-3.5 ${
              allAllowed
                ? 'bg-emerald-500/15 border-emerald-400/50 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
                : 'bg-white/[0.06] border-[#0891B2]/45'
            }`}
          >
            <SculptedShieldEmblem className="w-11 h-11" />
          </div>
          <h1 className="font-display text-[22px] font-bold text-white tracking-tight">
            App Permissions
          </h1>
          <p className="text-[12px] text-white/80 leading-relaxed mt-1 max-w-[280px]">
            Enable essential permissions for continuous LEAKX gas safety monitoring and cut-off protection.
          </p>
        </div>

        {/* Permission Glass Cards with Sculpted Emblems */}
        <div className="space-y-3">
          {items.map(({ key, title, desc, Emblem }) => {
            const granted = permissions[key];
            return (
              <div
                key={key}
                onClick={() => togglePermission(key)}
                className={`surface-glass-dark rounded-[20px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-all duration-250 ${
                  granted
                    ? '!border-[#0891B2] shadow-[0_8px_22px_-8px_rgba(8,145,178,0.28)]'
                    : 'hover:border-[#0891B2]/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                    <Emblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[13px] font-bold text-white truncate">
                      {title}
                    </h2>
                    <p className="text-[11px] text-white/75 leading-snug mt-0.5">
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
                  className={`min-h-[38px] px-3.5 rounded-full text-[11px] font-display font-bold cursor-pointer transition-all duration-200 shrink-0 flex items-center gap-1 ${
                    granted
                      ? 'bg-[#0891B2] text-white border border-[#0891B2]'
                      : 'bg-white/[0.06] text-[#0891B2] border border-[#0891B2]/45 hover:bg-[#0891B2]/20 hover:text-white'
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
          <div className="flex justify-center mt-4">
            <button
              type="button"
              onClick={allowAll}
              className="min-h-[38px] px-4 rounded-full bg-[#0891B2]/12 border border-[#0891B2]/35 inline-flex items-center gap-1.5 text-[11px] font-display font-semibold text-[#0891B2] hover:bg-[#0891B2]/20 hover:text-white cursor-pointer transition-colors"
            >
              <Check size={13} strokeWidth={2.5} />
              <span>Allow All Safety Permissions</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom CTA with frosted Obsidian fade */}
      <div className="px-5 pb-6 pt-3 bg-gradient-to-t from-[#08111E] via-[#08111E]/95 to-transparent shrink-0 flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => allAllowed && onContinue()}
          disabled={!allAllowed}
          className={`w-full min-h-[50px] px-6 rounded-full font-display font-bold text-[14px] flex items-center justify-center gap-2 transition-all duration-250 ${
            allAllowed
              ? 'bg-[#0891B2] hover:brightness-110 active:scale-[0.985] text-white cursor-pointer shadow-[0_10px_28px_-6px_rgba(8,145,178,0.45)]'
              : 'bg-white/[0.08] border border-white/20 text-white/65 cursor-not-allowed'
          }`}
        >
          <span>{allAllowed ? 'Continue' : `Continue (${allowedCount}/3 Allowed)`}</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <p className="text-[11px] text-center mt-2.5 text-white/70">
          {allAllowed ? (
            <span className="text-[#0891B2] font-semibold">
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
