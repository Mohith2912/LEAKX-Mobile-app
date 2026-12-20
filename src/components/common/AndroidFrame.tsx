import React from 'react';

interface AndroidFrameProps {
  children: React.ReactNode;
  currentScreen?: string;
  onJumpToScreen?: (screen: any) => void;
  statusTheme?: 'dark' | 'light';
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  statusTheme = 'light',
}) => {
  return (
    <div
      className="
        w-full
        h-full
        min-h-[100dvh]
        bg-[#050910]
        text-white
        flex
        flex-col
        items-center
        justify-center
        overflow-hidden
        font-sans
        antialiased
        relative
        p-0
        sm:p-3
      "
    >
      {/* Responsive phone presentation wrapper */}
      <div
        className={`
          relative
          flex
          flex-col
          overflow-hidden
          ${statusTheme === 'light' ? 'bg-[#F3F5F8]' : 'bg-[#08111E]'}
          shrink-0
          w-full
          h-[100dvh]
          max-w-full
          rounded-none
          border-0
          sm:w-auto sm:h-full sm:max-h-[min(880px,calc(100dvh-24px))] sm:aspect-[390/844] sm:max-w-[min(420px,calc(100vw-24px))] sm:rounded-[40px] sm:border-[6px] sm:border-[#1E2633] sm:ring-1 sm:ring-white/10 sm:shadow-[0_24px_64px_rgba(0,0,0,0.65)]
        `}
        style={{ boxSizing: 'border-box' }}
      >
        {/* Subtle hardware side buttons on desktop preview */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[9px] top-[140px] w-[4px] h-[44px] bg-[#2A3444] rounded-r-sm z-10 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[9px] top-[200px] w-[4px] h-[84px] bg-[#2A3444] rounded-r-sm z-10 pointer-events-none"
        />

        {/* App Content */}
        <main className="relative flex flex-col flex-1 min-h-0 min-w-0 w-full h-full overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
