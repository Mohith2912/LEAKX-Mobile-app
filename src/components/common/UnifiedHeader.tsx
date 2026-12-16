import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface UnifiedHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
  variant?: 'default' | 'danger';
}

export const UnifiedHeader: React.FC<UnifiedHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightSlot,
  children,
  variant = 'default',
}) => {
  return (
    <header
      className={`relative px-4 pt-3.5 pb-4 shrink-0 overflow-hidden ${
        variant === 'danger' ? 'lx-header-danger' : 'lx-header'
      }`}
    >
      {/* Lightweight Radial Glow (no GPU blur pass) */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(8, 145, 178, 0.22) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="lx-header-btn w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[17px] font-bold text-white leading-tight tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-medium leading-tight mt-0.5 truncate text-[#0891B2]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
      </div>

      {children && <div className="relative z-10 mt-3.5">{children}</div>}
    </header>
  );
};
