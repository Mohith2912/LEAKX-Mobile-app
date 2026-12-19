import React from 'react';
import { MainTab } from '../../types';
import { Home, BarChart2, TrendingUp, Fuel, User } from 'lucide-react';

interface BottomNavProps {
  currentTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
}) => {
  const navItemClass = (active: boolean) =>
    `flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-1 cursor-pointer transition-transform duration-150 active:scale-95 ${
      active ? 'text-[#0891B2]' : 'text-[#091220]/68 hover:text-[#091220]'
    }`;

  const labelClass = (active: boolean) =>
    `font-display text-[10px] leading-none mt-0.5 ${
      active ? 'font-bold text-[#0891B2]' : 'font-medium text-[#091220]/68'
    }`;

  return (
    <nav
      aria-label="Primary navigation"
      className="w-full surface-glass-light border-t border-white/90 px-1 shrink-0 flex items-center justify-around z-40 select-none relative min-h-[68px] pb-[calc(0.35rem+env(safe-area-inset-bottom,0px))]"
      data-purpose="bottom-tab-navigation"
    >
      <button onClick={() => onTabChange('home')} className={navItemClass(currentTab === 'home')} type="button" aria-label="Home" aria-current={currentTab === 'home' ? 'page' : undefined}>
        <Home size={20} strokeWidth={currentTab === 'home' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={labelClass(currentTab === 'home')}>Home</span>
      </button>

      <button onClick={() => onTabChange('usage')} className={navItemClass(currentTab === 'usage')} type="button" aria-label="Usage" aria-current={currentTab === 'usage' ? 'page' : undefined}>
        <BarChart2 size={20} strokeWidth={currentTab === 'usage' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={labelClass(currentTab === 'usage')}>Usage</span>
      </button>

      <div className="flex-1 min-h-[48px] flex flex-col items-center justify-end py-1 relative">
        <button
          type="button"
          onClick={() => onTabChange('analytics')}
          aria-label="Analytics"
          aria-current={currentTab === 'analytics' ? 'page' : undefined}
          className="surface-bento-dark absolute -top-5 w-[48px] h-[48px] !rounded-full bg-gradient-to-br from-[#08111E] to-[#112640] p-[3px] cursor-pointer active:scale-95 transition-transform duration-150 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2 border border-white/25 shadow-[0_-6px_20px_-4px_rgba(8,145,178,0.35)]"
        >
          <div
            className={`w-full h-full rounded-full flex items-center justify-center text-white transition-colors ${
              currentTab === 'analytics' ? 'bg-[#0891B2]' : 'bg-transparent'
            }`}
          >
            <TrendingUp size={21} strokeWidth={2.3} />
          </div>
        </button>
        <span className={labelClass(currentTab === 'analytics')}>Analytics</span>
      </div>

      <button onClick={() => onTabChange('refill')} className={navItemClass(currentTab === 'refill')} type="button" aria-label="Cylinder Refill" aria-current={currentTab === 'refill' ? 'page' : undefined}>
        <Fuel size={20} strokeWidth={currentTab === 'refill' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={labelClass(currentTab === 'refill')}>Refill</span>
      </button>

      <button onClick={() => onTabChange('profile')} className={navItemClass(currentTab === 'profile')} type="button" aria-label="Profile" aria-current={currentTab === 'profile' ? 'page' : undefined}>
        <User size={20} strokeWidth={currentTab === 'profile' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={labelClass(currentTab === 'profile')}>Profile</span>
      </button>
    </nav>
  );
};
