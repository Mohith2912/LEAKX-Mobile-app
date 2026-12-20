import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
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
    <div className="w-full h-full min-h-0 bg-[#08111E] text-white flex flex-col select-none relative overflow-hidden">
      {/* Top Nav Row */}
      <div className="px-4 pt-4 pb-3 border-b border-white/10 flex items-center justify-between shrink-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="w-11 h-11 rounded-xl border border-white/16 bg-white/[0.04] hover:bg-white/[0.1] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-colors text-white"
          >
            <ArrowLeft size={19} />
          </button>
        ) : (
          <div className="w-11" />
        )}

        <span className="font-mono-tech text-[12px] font-semibold text-[#0891B2]">
          {allowedCount} of 3 Enabled
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-5 pt-6 pb-4 flex flex-col">
        {/* Centered Sculpted Shield Hero */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-colors duration-200 mb-4 ${
              allAllowed
                ? 'bg-[#0891B2]/15 border-[#0891B2]'
                : 'bg-white/[0.04] border-white/15'
            }`}
          >
            <SculptedShieldEmblem className="w-11 h-11" />
          </div>
          <h1 className="font-display text-[24px] font-bold text-white leading-tight">
            App Permissions
          </h1>
          <p className="text-[13px] text-white/78 leading-[1.55] mt-1.5 max-w-[290px]">
            Enable essential permissions for continuous LEAKX gas safety monitoring and cut-off protection.
          </p>
        </div>

        {/* Hairline-Divided Permission Ledger */}
        <div className="rounded-2xl border border-white/14 bg-white/[0.03] divide-y divide-white/10 overflow-hidden">
          {items.map(({ key, title, desc, Emblem }) => {
            const granted = permissions[key];
            return (
              <div
                key={key}
                onClick={() => togglePermission(key)}
                className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
                    <Emblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[14px] font-bold text-white leading-snug">
                      {title}
                    </h2>
                    <p className="text-[12px] text-white/72 leading-snug mt-0.5">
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
                  className={`min-h-[38px] px-3.5 rounded-xl text-[12px] font-display font-bold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 ${
                    granted
                      ? 'bg-[#0891B2] text-white border border-[#0891B2]'
                      : 'bg-transparent text-[#0891B2] border border-[#0891B2]/50 hover:bg-[#0891B2]/15 hover:text-white'
                  }`}
                >
                  {granted ? (
                    <>
                      <Check size={13} strokeWidth={2.5} />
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
          <div className="flex justify-center mt-5">
            <button
              type="button"
              onClick={allowAll}
              className="min-h-[40px] px-4 rounded-xl border border-[#0891B2]/45 bg-[#0891B2]/10 inline-flex items-center gap-2 text-[12px] font-display font-semibold text-[#0891B2] hover:bg-[#0891B2]/20 hover:text-white cursor-pointer transition-colors"
            >
              <ShieldCheck size={14} className="shrink-0" />
              <span>Allow All Safety Permissions</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="px-5 pb-6 pt-3 border-t border-white/10 bg-[#08111E] shrink-0 flex flex-col items-center">
        <button
          type="button"
          onClick={() => allAllowed && onContinue()}
          disabled={!allAllowed}
          className={`w-full min-h-[50px] px-6 rounded-xl font-display font-bold text-[15px] flex items-center justify-center gap-2 transition-colors ${
            allAllowed
              ? 'bg-[#0891B2] hover:brightness-105 active:scale-[0.985] text-white cursor-pointer'
              : 'bg-white/[0.06] border border-white/16 text-white/60 cursor-not-allowed'
          }`}
        >
          <span>{allAllowed ? 'Continue' : `Continue (${allowedCount}/3 Allowed)`}</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <p className="text-[12px] text-center mt-2.5 text-white/68">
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
