import React from 'react';
import { ArrowLeft } from 'lucide-react';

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
      className={`relative px-4 pt-3.5 pb-4 shrink-0 ${
        variant === 'danger' ? 'lx-header-danger' : 'lx-header'
      }`}
    >
      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="lx-header-btn w-11 h-11 rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <ArrowLeft size={19} strokeWidth={1.9} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[19px] font-bold text-white leading-snug tracking-[0.005em] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="font-body text-[11.5px] font-medium leading-tight mt-0.5 truncate text-[#0891B2]">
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
