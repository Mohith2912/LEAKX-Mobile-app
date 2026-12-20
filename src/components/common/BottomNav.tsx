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
    `relative flex-1 min-h-[50px] flex flex-col items-center justify-center pt-1.5 pb-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-1 cursor-pointer transition-colors duration-150 active:scale-[0.97] ${
      active ? 'text-[#0891B2]' : 'text-[#091220]/70 hover:text-[#091220]'
    }`;

  const labelClass = (active: boolean) =>
    `font-display text-[10.5px] leading-none mt-1 tracking-[0.01em] whitespace-nowrap ${
      active ? 'font-bold text-[#0891B2]' : 'font-normal text-[#091220]/70'
    }`;

  const activeIndicator = (active: boolean) =>
    active ? (
      <span
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-[2px] bg-[#0891B2]"
      />
    ) : null;

  return (
    <nav
      aria-label="Primary navigation"
      className="w-full bg-white border-t border-[#091220]/12 px-1 shrink-0 flex items-stretch justify-around z-40 select-none relative min-h-[64px] pb-[calc(0.35rem+env(safe-area-inset-bottom,0px))]"
      data-purpose="bottom-tab-navigation"
    >
      <button
        onClick={() => onTabChange('home')}
        className={navItemClass(currentTab === 'home')}
        type="button"
        aria-label="Home"
        aria-current={currentTab === 'home' ? 'page' : undefined}
      >
        {activeIndicator(currentTab === 'home')}
        <Home size={19} strokeWidth={currentTab === 'home' ? 2.15 : 1.7} />
        <span className={labelClass(currentTab === 'home')}>Home</span>
      </button>

      <button
        onClick={() => onTabChange('usage')}
        className={navItemClass(currentTab === 'usage')}
        type="button"
        aria-label="Usage"
        aria-current={currentTab === 'usage' ? 'page' : undefined}
      >
        {activeIndicator(currentTab === 'usage')}
        <BarChart2 size={19} strokeWidth={currentTab === 'usage' ? 2.15 : 1.7} />
        <span className={labelClass(currentTab === 'usage')}>Usage</span>
      </button>

      <div className="relative flex-1 min-h-[50px] flex flex-col items-center justify-end pb-1">
        {activeIndicator(currentTab === 'analytics')}
        <button
          type="button"
          onClick={() => onTabChange('analytics')}
          aria-label="Analytics"
          aria-current={currentTab === 'analytics' ? 'page' : undefined}
          className={`absolute -top-4 w-[44px] h-[44px] rounded-full cursor-pointer active:scale-95 transition-all duration-150 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2 border-2 border-white shadow-[0_4px_10px_-3px_rgba(8,17,30,0.32)] ${
            currentTab === 'analytics'
              ? 'bg-[#0891B2] text-white'
              : 'bg-[#08111E] text-white hover:bg-[#0F2036]'
          }`}
        >
          <TrendingUp size={19} strokeWidth={2.05} />
        </button>
        <span className={labelClass(currentTab === 'analytics')}>Analytics</span>
      </div>

      <button
        onClick={() => onTabChange('refill')}
        className={navItemClass(currentTab === 'refill')}
        type="button"
        aria-label="Cylinder Refill"
        aria-current={currentTab === 'refill' ? 'page' : undefined}
      >
        {activeIndicator(currentTab === 'refill')}
        <Fuel size={19} strokeWidth={currentTab === 'refill' ? 2.15 : 1.7} />
        <span className={labelClass(currentTab === 'refill')}>Refill</span>
      </button>

      <button
        onClick={() => onTabChange('profile')}
        className={navItemClass(currentTab === 'profile')}
        type="button"
        aria-label="Profile"
        aria-current={currentTab === 'profile' ? 'page' : undefined}
      >
        {activeIndicator(currentTab === 'profile')}
        <User size={19} strokeWidth={currentTab === 'profile' ? 2.15 : 1.7} />
        <span className={labelClass(currentTab === 'profile')}>Profile</span>
      </button>
    </nav>
  );
};
