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
  return (
    <nav
      className="w-full surface-glass-light border-t border-white/80 px-1 shrink-0 flex items-center justify-around z-40 select-none relative h-[70px] pb-[calc(0.35rem+env(safe-area-inset-bottom,0px))]"
      data-purpose="bottom-tab-navigation"
    >
      {/* Tab 1: Home */}
      <button
        onClick={() => onTabChange('home')}
        className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 focus:outline-none cursor-pointer transition-all duration-150 active:scale-95 ${
          currentTab === 'home' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
        }`}
        type="button"
        aria-label="Home"
      >
        <Home size={20} strokeWidth={currentTab === 'home' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={`text-[10px] leading-none ${currentTab === 'home' ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}`}>
          Home
        </span>
      </button>

      {/* Tab 2: Usage */}
      <button
        onClick={() => onTabChange('usage')}
        className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 focus:outline-none cursor-pointer transition-all duration-150 active:scale-95 ${
          currentTab === 'usage' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
        }`}
        type="button"
        aria-label="Usage"
      >
        <BarChart2 size={20} strokeWidth={currentTab === 'usage' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={`text-[10px] leading-none ${currentTab === 'usage' ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}`}>
          Usage
        </span>
      </button>

      {/* Tab 3: Center Floating Claymorphic Analytics Button */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <button
          onClick={() => onTabChange('analytics')}
          className="surface-clay-dark absolute -top-6 w-[58px] h-[58px] rounded-full bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-[3px] cursor-pointer active:scale-95 transition-transform duration-150 flex items-center justify-center focus:outline-none border border-white/25"
          type="button"
          aria-label="Analytics"
        >
          <div
            className={`w-full h-full rounded-full flex items-center justify-center text-white transition-colors ${
              currentTab === 'analytics' ? 'bg-gradient-to-br from-sky-500 to-cyan-600' : 'bg-transparent'
            }`}
          >
            <TrendingUp size={22} strokeWidth={2.3} />
          </div>
        </button>
      </div>

      {/* Tab 4: Refill */}
      <button
        onClick={() => onTabChange('refill')}
        className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 focus:outline-none cursor-pointer transition-all duration-150 active:scale-95 ${
          currentTab === 'refill' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
        }`}
        type="button"
        aria-label="Cylinder Refill"
      >
        <Fuel size={20} strokeWidth={currentTab === 'refill' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={`text-[10px] leading-none ${currentTab === 'refill' ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}`}>
          Refill
        </span>
      </button>

      {/* Tab 5: Profile */}
      <button
        onClick={() => onTabChange('profile')}
        className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 focus:outline-none cursor-pointer transition-all duration-150 active:scale-95 ${
          currentTab === 'profile' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
        }`}
        type="button"
        aria-label="Profile"
      >
        <User size={20} strokeWidth={currentTab === 'profile' ? 2.4 : 1.9} className="mb-0.5" />
        <span className={`text-[10px] leading-none ${currentTab === 'profile' ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}`}>
          Profile
        </span>
      </button>
    </nav>
  );
};
