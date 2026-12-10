import React, { useEffect, useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  // 'circuits' -> 'outline' -> 'ignite'
  const [phase, setPhase] = useState<'circuits' | 'outline' | 'ignite'>('circuits');
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const tOutline = setTimeout(() => setPhase('outline'), 850);
    const tIgnite = setTimeout(() => setPhase('ignite'), 1750);
    const tExit = setTimeout(() => setExiting(true), 4100);
    const tFinish = setTimeout(() => onFinish(), 4550);

    return () => {
      clearTimeout(tOutline);
      clearTimeout(tIgnite);
      clearTimeout(tExit);
      clearTimeout(tFinish);
    };
  }, [onFinish]);

  return (
    <div
      className={`relative w-full h-full bg-[#03090F] text-white flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-450 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Deep Cyan Radial Core Glow */}
      <div
        className={`absolute w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none transition-all duration-1000 ${
          phase === 'ignite' ? 'scale-125 opacity-90' : phase === 'outline' ? 'scale-100 opacity-60' : 'scale-50 opacity-20'
        }`}
      />

      {/* 3D Perspective Cyber Floor Grid (appears on ignite, matching 00:05 of video) */}
      <div
        className={`absolute bottom-0 inset-x-0 h-[38%] pointer-events-none transition-opacity duration-1000 ${
          phase === 'ignite' ? 'opacity-45' : 'opacity-10'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(34,211,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.22) 1px, transparent 1px)',
          backgroundSize: '36px 26px',
          transform: 'perspective(340px) rotateX(62deg) scale(1.4)',
          transformOrigin: 'bottom center',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Dense Glowing Cyan Circuit Board Traces Converging to Center (matching 00:01-00:03) */}
      <svg
        viewBox="0 0 390 844"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="cTrace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(34,211,238,0.1)" />
            <stop offset="60%" stopColor="rgba(34,211,238,0.95)" />
            <stop offset="100%" stopColor="rgba(165,243,252,1)" />
          </linearGradient>
        </defs>

        {/* Background subtle circuit grid */}
        <g stroke="rgba(34,211,238,0.12)" strokeWidth="1">
          <path d="M 40 0 V 180 L 110 250 H 165" />
          <path d="M 350 0 V 160 L 280 230 H 225" />
          <path d="M 0 300 H 85 L 135 350" />
          <path d="M 390 310 H 305 L 255 360" />
          <path d="M 45 844 V 660 L 115 590 H 165" />
          <path d="M 345 844 V 650 L 275 580 H 225" />
        </g>

        {/* Active Animated Neon Cyan Circuit Traces */}
        <g filter="url(#neonGlow)" stroke="url(#cTrace)" strokeWidth="1.6" strokeLinecap="round">
          <path d="M 75 0 V 140 L 135 200 V 325" className="animate-leakx-circuit" />
          <path d="M 195 0 V 110 L 175 130 V 310" className="animate-leakx-circuit" style={{ animationDelay: '80ms' }} />
          <path d="M 315 0 V 135 L 255 195 V 325" className="animate-leakx-circuit" style={{ animationDelay: '140ms' }} />

          <path d="M 0 230 H 75 L 135 290 H 160" className="animate-leakx-circuit" style={{ animationDelay: '100ms' }} />
          <path d="M 390 230 H 315 L 255 290 H 230" className="animate-leakx-circuit" style={{ animationDelay: '160ms' }} />

          <path d="M 0 420 H 95 L 130 385" className="animate-leakx-circuit" style={{ animationDelay: '200ms' }} />
          <path d="M 390 420 H 295 L 260 385" className="animate-leakx-circuit" style={{ animationDelay: '220ms' }} />

          <path d="M 0 580 H 85 L 140 525" className="animate-leakx-circuit" style={{ animationDelay: '260ms' }} />
          <path d="M 390 580 H 305 L 250 525" className="animate-leakx-circuit" style={{ animationDelay: '280ms' }} />

          <path d="M 85 844 V 690 L 145 630 V 520" className="animate-leakx-circuit" style={{ animationDelay: '180ms' }} />
          <path d="M 195 844 V 720 L 210 705 V 535" className="animate-leakx-circuit" style={{ animationDelay: '240ms' }} />
          <path d="M 305 844 V 690 L 245 630 V 520" className="animate-leakx-circuit" style={{ animationDelay: '300ms' }} />
        </g>

        {/* Glowing Circuit Junction Nodes */}
        <g fill="#67E8F9" filter="url(#neonGlow)" className={`transition-opacity duration-500 ${phase === 'circuits' ? 'opacity-60' : 'opacity-100'}`}>
          <circle cx="135" cy="200" r="3" />
          <circle cx="255" cy="195" r="3" />
          <circle cx="75" cy="230" r="2.5" />
          <circle cx="315" cy="230" r="2.5" />
          <circle cx="95" cy="420" r="3" />
          <circle cx="295" cy="420" r="3" />
          <circle cx="145" cy="630" r="3" />
          <circle cx="245" cy="630" r="3" />
        </g>
      </svg>

      {/* Center Exact LEAKX Logo Stage (Seamless Neon-Cyan Illumination on Dark Circuit Stage) */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Charging Neon Energy Ring before Reveal */}
        <div
          className={`absolute w-52 h-52 rounded-full border border-cyan-300/40 transition-all duration-700 pointer-events-none ${
            phase === 'outline'
              ? 'scale-100 opacity-90 shadow-[0_0_40px_rgba(34,211,238,0.45)]'
              : phase === 'ignite'
                ? 'scale-125 opacity-0'
                : 'scale-50 opacity-0'
          }`}
        />

        {/* Exact Current Application LEAKX Logo with Dark-Stage Neon Cyan Illumination */}
        <div
          className={`relative transition-all duration-900 ease-out ${
            phase === 'circuits'
              ? 'opacity-0 scale-75 blur-sm'
              : phase === 'outline'
                ? 'opacity-70 scale-95 brightness-125'
                : 'opacity-100 scale-105'
          }`}
          style={{
            filter:
              phase === 'ignite'
                ? 'invert(1) hue-rotate(180deg) brightness(1.22) contrast(1.25) drop-shadow(0 0 26px rgba(34,211,238,0.9))'
                : 'invert(1) hue-rotate(180deg) brightness(1.1) contrast(1.15) drop-shadow(0 0 14px rgba(34,211,238,0.6))',
            mixBlendMode: 'screen',
          }}
        >
          <LeakXLogo size="xl" showText={true} />
        </div>
      </div>

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={onFinish}
        className="absolute bottom-7 right-6 z-20 px-4 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-cyan-400/25 text-cyan-100/80 hover:text-white text-xs font-semibold backdrop-blur-md cursor-pointer active:scale-95 transition-all"
      >
        Skip
      </button>
    </div>
  );
};
