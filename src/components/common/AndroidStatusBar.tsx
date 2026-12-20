import React from 'react';
import { Wifi, Battery } from 'lucide-react';

interface AndroidStatusBarProps {
  theme?: 'light' | 'dark' | 'transparent';
  time?: string;
}

export const AndroidStatusBar: React.FC<AndroidStatusBarProps> = ({
  theme = 'light',
  time = '9:41',
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`w-full h-8 px-6 pt-1.5 shrink-0 flex items-center justify-between text-xs select-none z-40 transition-colors ${
        isDark ? 'text-white' : 'text-[#091220]'
      }`}
    >
      {/* Clock */}
      <span className="font-mono-tech font-bold tracking-tight text-[13px] leading-none">
        {time}
      </span>

      {/* Right icons: Signal, Wi-Fi, Battery */}
      <div className="flex items-center space-x-1.5">
        <div className="flex items-end space-x-[2px] h-3 mr-0.5">
          <span className={`w-[2px] h-[3px] rounded-[1px] ${isDark ? 'bg-white' : 'bg-[#08111E]'}`} />
          <span className={`w-[2px] h-[5px] rounded-[1px] ${isDark ? 'bg-white' : 'bg-[#08111E]'}`} />
          <span className={`w-[2px] h-[7px] rounded-[1px] ${isDark ? 'bg-white' : 'bg-[#08111E]'}`} />
          <span className={`w-[2px] h-[9px] rounded-[1px] ${isDark ? 'bg-white' : 'bg-[#08111E]'}`} />
        </div>
        <Wifi size={13} strokeWidth={2.2} />
        <div className="flex items-center">
          <Battery size={15} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};
