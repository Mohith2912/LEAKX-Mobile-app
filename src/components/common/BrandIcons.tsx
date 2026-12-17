import React from 'react';

interface BadgeProps {
  className?: string;
}

/** Multi-layered sculpted vector emblems for LEAKX screens (zero flat AI wireframes). */
export const SculptedShieldEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxShieldGrad" x1="8" y1="6" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="55%" stopColor="#0891B2" />
        <stop offset="100%" stopColor="#0E7490" />
      </linearGradient>
    </defs>
    <path
      d="M24 5L9 11.2V22.8C9 32.1 15.4 40.3 24 43C32.6 40.3 39 32.1 39 22.8V11.2L24 5Z"
      fill="url(#lxShieldGrad)"
    />
    <path
      d="M24 8.2L12 13.2V22.6C12 30.1 17 36.7 24 39.2C31 36.7 36 30.1 36 22.6V13.2L24 8.2Z"
      fill="rgba(255,255,255,0.14)"
    />
    <path
      d="M18.5 24.3L22.2 28L30 20"
      stroke="#FFFFFF"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SculptedLocationEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxPinGrad" x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>
    </defs>
    <ellipse cx="24" cy="40.5" rx="11" ry="3.2" fill="rgba(244,63,94,0.28)" />
    <path
      d="M24 6C16.82 6 11 11.72 11 18.78C11 28.05 24 39.5 24 39.5C24 39.5 37 28.05 37 18.78C37 11.72 31.18 6 24 6Z"
      fill="url(#lxPinGrad)"
    />
    <circle cx="24" cy="18.5" r="6" fill="#FFFFFF" />
    <circle cx="24" cy="18.5" r="2.6" fill="#E11D48" />
  </svg>
);

export const SculptedBluetoothEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxBleGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="36" height="36" rx="18" fill="url(#lxBleGrad)" />
    <circle cx="24" cy="24" r="14" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" />
    <path
      d="M19 17.5L29 27.5L23.5 33V15L29 20.5L19 30.5"
      stroke="#FFFFFF"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SculptedBellEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxBellGrad" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <path d="M10 17C11.5 13 14.5 10.5 18 9.2" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M38 17C36.5 13 33.5 10.5 30 9.2" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    <path
      d="M24 9C17.9 9 13 13.9 13 20V27.5L10.2 31.8C9.8 32.5 10.3 33.5 11.2 33.5H36.8C37.7 33.5 38.2 32.5 37.8 31.8L35 27.5V20C35 13.9 30.1 9 24 9Z"
      fill="url(#lxBellGrad)"
    />
    <path d="M20.5 35.5C21.2 37.5 22.5 38.8 24 38.8C25.5 38.8 26.8 37.5 27.5 35.5H20.5Z" fill="#B45309" />
  </svg>
);

export const SculptedWifiEmblem: React.FC<BadgeProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="32" height="32" rx="16" fill="rgba(16,185,129,0.16)" />
    <path d="M9.5 17C15.5 11.5 24.5 11.5 30.5 17" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M13.5 21.5C17.2 18 22.8 18 26.5 21.5" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="20" cy="27" r="2.6" fill="#10B981" />
  </svg>
);

export const SculptedSignalEmblem: React.FC<BadgeProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="32" height="32" rx="16" fill="rgba(245,158,11,0.16)" />
    <rect x="10.5" y="23" width="3.5" height="6.5" rx="1.75" fill="#F59E0B" />
    <rect x="16" y="19" width="3.5" height="10.5" rx="1.75" fill="#F59E0B" />
    <rect x="21.5" y="14.5" width="3.5" height="15" rx="1.75" fill="#F59E0B" />
    <rect x="27" y="10.5" width="3.5" height="19" rx="1.75" fill="#D97706" />
  </svg>
);

export const SculptedValveEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxValveGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="100%" stopColor="#0891B2" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="18" fill="rgba(8,145,178,0.14)" />
    <circle cx="24" cy="24" r="11" stroke="url(#lxValveGrad)" strokeWidth="3.2" />
    <path d="M24 10V24M14.5 24H33.5" stroke="#0891B2" strokeWidth="3" strokeLinecap="round" />
    <circle cx="24" cy="24" r="4" fill="#FFFFFF" stroke="#0891B2" strokeWidth="2.4" />
  </svg>
);

export const SculptedAlertEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxAlertGrad" x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F87171" />
        <stop offset="100%" stopColor="#DC2626" />
      </linearGradient>
    </defs>
    <path
      d="M21.4 9.6C22.5 7.5 25.5 7.5 26.6 9.6L40.4 35.6C41.4 37.6 40 40 37.7 40H10.3C8 40 6.6 37.6 7.6 35.6L21.4 9.6Z"
      fill="url(#lxAlertGrad)"
    />
    <rect x="22.5" y="18" width="3" height="10" rx="1.5" fill="#FFFFFF" />
    <circle cx="24" cy="32.5" r="2" fill="#FFFFFF" />
  </svg>
);

export const SculptedStandEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxStandGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="100%" stopColor="#0891B2" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="18" fill="rgba(8,145,178,0.12)" />
    <circle cx="24" cy="24" r="12" stroke="url(#lxStandGrad)" strokeWidth="2.4" strokeDasharray="4 3" />
    <path d="M24 9V14M24 34V39M9 24H14M34 24H39" stroke="#0891B2" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="24" cy="24" r="5.5" fill="url(#lxStandGrad)" />
    <circle cx="24" cy="24" r="2.2" fill="#FFFFFF" />
  </svg>
);

export const SculptedRemoteEmblem: React.FC<BadgeProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lxRemoteGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="36" height="36" rx="14" fill="rgba(2,132,199,0.12)" />
    <path d="M16 14V34M24 14V34M32 14V34" stroke="rgba(9,18,32,0.2)" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="16" cy="20" r="3.4" fill="url(#lxRemoteGrad)" />
    <circle cx="24" cy="28" r="3.4" fill="#08111E" />
    <circle cx="32" cy="18" r="3.4" fill="url(#lxRemoteGrad)" />
  </svg>
);
