import React, { useState } from 'react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { Shield, MapPin, Bluetooth, Bell, ArrowRight, Check } from 'lucide-react';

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

  const handleContinue = () => {
    if (!allAllowed) return;
    onContinue();
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="App Permissions"
        subtitle={`${allowedCount}/3 Safety Permissions Enabled`}
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 space-y-3.5">
        {/* Top Intro Card */}
        <div className="lx-card p-4 flex items-center gap-3">
          <div className="w-12 h-12 lx-card-inset flex items-center justify-center text-[#0891B2] shrink-0">
            <Shield size={24} strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15px] font-bold text-[#0B1526] truncate">
              Enable Required Access
            </h2>
            <p className="text-[11px] text-[#475569] leading-snug mt-0.5">
              Allow location, Bluetooth, and alerts for full LEAKX safety features.
            </p>
          </div>
        </div>

        {/* Location Access */}
        <div className="lx-card p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 lx-card-inset flex items-center justify-center text-[#0891B2] shrink-0">
              <MapPin size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[13px] font-bold text-[#0B1526] truncate">
                Location Access
              </h3>
              <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                Device discovery &amp; regional gas supplier data
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => togglePermission('location')}
            className={`min-h-[38px] px-3.5 rounded-xl text-[12px] font-bold cursor-pointer transition-all shrink-0 ${
              permissions.location
                ? 'bg-emerald-50 text-[#059669] border border-emerald-200 flex items-center gap-1'
                : 'lx-btn-secondary !min-h-[38px] !rounded-xl !px-3.5 text-[#0891B2]'
            }`}
          >
            {permissions.location ? (
              <>
                <Check size={13} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>

        {/* Bluetooth */}
        <div className="lx-card p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 lx-card-inset flex items-center justify-center text-[#0F2137] shrink-0">
              <Bluetooth size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[13px] font-bold text-[#0B1526] truncate">
                Bluetooth
              </h3>
              <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                Required to detect and pair your LEAKX regulator
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => togglePermission('bluetooth')}
            className={`min-h-[38px] px-3.5 rounded-xl text-[12px] font-bold cursor-pointer transition-all shrink-0 ${
              permissions.bluetooth
                ? 'bg-emerald-50 text-[#059669] border border-emerald-200 flex items-center gap-1'
                : 'lx-btn-secondary !min-h-[38px] !rounded-xl !px-3.5 text-[#0891B2]'
            }`}
          >
            {permissions.bluetooth ? (
              <>
                <Check size={13} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>

        {/* Notifications */}
        <div className="lx-card p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 lx-card-inset flex items-center justify-center text-[#D97706] shrink-0">
              <Bell size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[13px] font-bold text-[#0B1526] truncate">
                Notifications
              </h3>
              <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                Instant safety alerts and gas leak warnings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => togglePermission('notifications')}
            className={`min-h-[38px] px-3.5 rounded-xl text-[12px] font-bold cursor-pointer transition-all shrink-0 ${
              permissions.notifications
                ? 'bg-emerald-50 text-[#059669] border border-emerald-200 flex items-center gap-1'
                : 'lx-btn-secondary !min-h-[38px] !rounded-xl !px-3.5 text-[#0891B2]'
            }`}
          >
            {permissions.notifications ? (
              <>
                <Check size={13} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>
      </div>

      {/* Continue CTA */}
      <div className="px-4 pb-5 pt-2 shrink-0 flex flex-col items-center">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!allAllowed}
          className={`w-full min-h-[48px] px-6 text-[13px] flex items-center justify-center gap-2 transition-all ${
            allAllowed
              ? 'lx-btn-primary cursor-pointer'
              : 'lx-btn-secondary opacity-60 text-[#64748B] cursor-not-allowed'
          }`}
        >
          <span>
            {allAllowed
              ? 'Continue'
              : `Continue (${allowedCount}/3 Allowed)`}
          </span>
          <ArrowRight size={16} className="shrink-0" />
        </button>

        <p className="text-[11px] text-center mt-2">
          {allAllowed ? (
            <span className="text-[#059669] font-semibold">
              ✓ All required permissions granted
            </span>
          ) : (
            <span className="text-[#64748B]">
              Please tap &ldquo;Allow&rdquo; on all 3 permissions to continue
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
