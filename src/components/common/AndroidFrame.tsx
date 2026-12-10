import React from 'react';

interface AndroidFrameProps {
  children: React.ReactNode;
  currentScreen?: string;
  onJumpToScreen?: (screen: any) => void;
  statusTheme?: 'dark' | 'light';
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  currentScreen = 'dashboard',
  onJumpToScreen = () => {},
  statusTheme = 'light',
}) => {
  return (
    <div
      className="
        w-full
        h-full
        min-h-[100dvh]
        bg-black
        text-slate-100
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
      {/* =====================================================
          RESPONSIVE PHONE PRESENTATION WRAPPER
          - On mobile viewports: seamlessly fills 100% of screen
          - On desktop/tablet viewports: centered realistic smartphone frame
            adapted to portrait or landscape depending on current screen
          ===================================================== */}
      {(() => {
        const isLandscape = currentScreen === 'cylinder-stand-controller';
        return (
          <div
            className={`
              relative
              flex
              flex-col
              overflow-hidden
              ${statusTheme === 'light' ? 'bg-slate-50' : 'bg-[#0d1117]'}
              shrink-0
              w-full
              h-[100dvh]
              max-w-full
              rounded-none
              border-0
              ${
                isLandscape
                  ? 'sm:w-auto sm:h-full sm:max-h-[min(540px,calc(100dvh-24px))] sm:aspect-[844/390] sm:max-w-[min(960px,calc(100vw-24px))] sm:rounded-[36px] sm:border-[7px] sm:border-[#2d3342] sm:ring-1 sm:ring-slate-800 sm:shadow-[0_25px_80px_rgba(0,0,0,0.9)]'
                  : 'sm:w-auto sm:h-full sm:max-h-[min(880px,calc(100dvh-24px))] sm:aspect-[390/844] sm:max-w-[min(420px,calc(100vw-24px))] sm:rounded-[44px] sm:border-[7px] sm:border-[#2d3342] sm:ring-1 sm:ring-slate-800 sm:shadow-[0_25px_80px_rgba(0,0,0,0.9)]'
              }
            `}
            style={{
              boxSizing: 'border-box',
            }}
          >
            {/* Hardware Buttons (Visible on desktop/tablet presentation) */}
            {!isLandscape ? (
              <>
                <div className="hidden sm:block absolute -right-[11px] top-[140px] w-[5px] h-[48px] bg-[#3a4256] rounded-r-md z-10 pointer-events-none" />
                <div className="hidden sm:block absolute -right-[11px] top-[205px] w-[5px] h-[90px] bg-[#3a4256] rounded-r-md z-10 pointer-events-none" />
              </>
            ) : (
              <>
                <div className="hidden sm:block absolute -top-[11px] right-[140px] h-[5px] w-[48px] bg-[#3a4256] rounded-t-md z-10 pointer-events-none" />
                <div className="hidden sm:block absolute -top-[11px] right-[205px] h-[5px] w-[90px] bg-[#3a4256] rounded-t-md z-10 pointer-events-none" />
              </>
            )}

            {/* App Content */}
            <main
              className="
                relative
                flex
                flex-col
                flex-1
                min-h-0
                min-w-0
                w-full
                h-full
                overflow-hidden
              "
            >
              {children}
            </main>
          </div>
        );
      })()}
    </div>
  );
};

