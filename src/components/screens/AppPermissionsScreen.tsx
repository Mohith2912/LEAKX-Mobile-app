import React, { useState } from 'react';
import { Shield, MapPin, Bluetooth, Bell, ArrowRight, Check } from 'lucide-react';

interface AppPermissionsScreenProps {
  onContinue: () => void;
}

export const AppPermissionsScreen: React.FC<AppPermissionsScreenProps> = ({
  onContinue,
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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white text-slate-800 flex flex-col justify-between p-6 select-none relative overflow-y-auto">
      {/* Top Header */}
      <div className="flex flex-col items-center text-center pt-4">
        {/* Shield Icon in Glow */}
        <div className="w-16 h-16 rounded-full bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 mb-4 shadow-[0_0_24px_rgba(6,182,212,0.18)]">
          <Shield size={32} strokeWidth={1.75} />
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-1 tracking-tight">
          App Permissions
        </h1>
        <p className="text-xs text-slate-500 max-w-[260px] leading-relaxed">
          Enable permissions for full LEAKX safety features
        </p>
      </div>

      {/* Permission Cards List */}
      <div className="space-y-3.5 my-6">
        {/* Location Access */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-2xs transition-colors">
          <div className="flex items-start space-x-3 pr-2">
            <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
              <MapPin size={17} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">Location Access</h3>
              <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                Device discovery &amp; regional gas supplier data
              </p>
            </div>
          </div>
          <button
            onClick={() => togglePermission('location')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              permissions.location
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center space-x-1'
                : 'bg-white border border-blue-600 text-blue-600 hover:bg-blue-50'
            }`}
          >
            {permissions.location ? (
              <>
                <Check size={12} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>

        {/* Bluetooth */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-2xs transition-colors">
          <div className="flex items-start space-x-3 pr-2">
            <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
              <Bluetooth size={17} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">Bluetooth</h3>
              <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                Required to detect and pair your LEAKX regulator
              </p>
            </div>
          </div>
          <button
            onClick={() => togglePermission('bluetooth')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              permissions.bluetooth
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center space-x-1'
                : 'bg-white border border-indigo-600 text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            {permissions.bluetooth ? (
              <>
                <Check size={12} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>

        {/* Notifications */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-2xs transition-colors">
          <div className="flex items-start space-x-3 pr-2">
            <div className="w-9 h-9 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
              <Bell size={17} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">Notifications</h3>
              <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                Instant safety alerts and gas leak warnings
              </p>
            </div>
          </div>
          <button
            onClick={() => togglePermission('notifications')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              permissions.notifications
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center space-x-1'
                : 'bg-white border border-amber-600 text-amber-600 hover:bg-amber-50'
            }`}
          >
            {permissions.notifications ? (
              <>
                <Check size={12} />
                <span>Allowed</span>
              </>
            ) : (
              'Allow'
            )}
          </button>
        </div>
      </div>

      {/* Continue Button */}
      <div className="pt-4 flex flex-col items-center">
        <button
          onClick={handleContinue}
          disabled={!allAllowed}
          className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 transition-all ${
            allAllowed
              ? 'bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-[0.98] cursor-pointer'
              : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>
            {allAllowed
              ? 'Continue'
              : `Continue (${allowedCount}/3 Allowed)`}
          </span>
          <ArrowRight
            size={16}
            className={allAllowed ? 'text-white' : 'text-slate-400'}
          />
        </button>

        <p className="text-[11px] text-center mt-2.5 transition-colors">
          {allAllowed ? (
            <span className="text-emerald-600 font-semibold">
              ✓ All required permissions granted
            </span>
          ) : (
            <span className="text-slate-500">
              Please tap &ldquo;Allow&rdquo; on all 3 permissions to continue
            </span>
          )}
        </p>
      </div>
    </div>
  );
};
