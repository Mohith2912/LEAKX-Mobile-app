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
      {/* Subtle Ambient Glow */}
      <div
        className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl pointer-events-none ${
          variant === 'danger' ? 'bg-rose-400/20' : 'bg-cyan-400/15'
        }`}
      />

      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[17px] font-bold text-white leading-tight tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p
                className={`text-[11px] font-medium leading-tight mt-0.5 truncate ${
                  variant === 'danger' ? 'text-rose-100/90' : 'text-cyan-200/85'
                }`}
              >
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
