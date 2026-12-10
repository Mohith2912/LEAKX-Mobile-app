import React, { useEffect, useRef, useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  // 'circuits' (00:00-00:01) -> 'outline' (00:02-00:03) -> 'ignite' (00:04-00:09)
  const [phase, setPhase] = useState<'circuits' | 'outline' | 'ignite'>('circuits');
  const [exiting, setExiting] = useState(false);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const finishedRef = useRef(false);

  const triggerFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinishRef.current();
  };

  useEffect(() => {
    const tOutline = setTimeout(() => setPhase('outline'), 850);
    const tIgnite = setTimeout(() => setPhase('ignite'), 1800);
    const tExit = setTimeout(() => setExiting(true), 4200);
    const tFinish = setTimeout(() => triggerFinish(), 4650);

    return () => {
      clearTimeout(tOutline);
      clearTimeout(tIgnite);
      clearTimeout(tExit);
      clearTimeout(tFinish);
    };
  }, []);

  return (
    <div
      className={`relative w-full h-full bg-[#02080E] text-white flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Ambient Deep Cyan Core Radial Bloom (separate composited layer, no filter flicker) */}
      <div
        className={`absolute w-80 h-80 rounded-full pointer-events-none transition-all duration-1000 ease-out will-change-transform ${
          phase === 'ignite'
            ? 'scale-125 opacity-100'
            : phase === 'outline'
              ? 'scale-100 opacity-65'
              : 'scale-50 opacity-20'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.34) 0%, rgba(6,182,212,0.14) 42%, rgba(2,8,14,0) 72%)',
        }}
      />

      {/* 3D Perspective Cyber Floor Grid + Horizon Glow (illuminates cleanly in ignite phase) */}
      <div
        className={`absolute bottom-0 inset-x-0 h-[40%] pointer-events-none transition-opacity duration-1000 ease-out ${
          phase === 'ignite' ? 'opacity-65' : phase === 'outline' ? 'opacity-15' : 'opacity-0'
        }`}
      >
        {/* Soft cyan horizon glow line */}
        <div
          className="absolute top-[28%] inset-x-6 h-px"
          style={{
            background:
              'linear-gradient(90deg, rgba(34,211,238,0) 0%, rgba(34,211,238,0.45) 50%, rgba(34,211,238,0) 100%)',
          }}
        />
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(34,211,238,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.28) 1px, transparent 1px)',
            backgroundSize: '34px 24px',
            transform: 'perspective(320px) rotateX(64deg) scale(1.45)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 92%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 92%)',
          }}
        />
      </div>

      {/* Circuit Board Traces & Junction Nodes Shooting Inward from All Edges */}
      <svg
        viewBox="0 0 390 844"
        fill="none"
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-700 ease-out ${
          phase === 'ignite' ? 'opacity-40' : 'opacity-100'
        }`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="cTrace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(34,211,238,0.18)" />
            <stop offset="55%" stopColor="rgba(34,211,238,0.95)" />
            <stop offset="100%" stopColor="rgba(165,243,252,1)" />
          </linearGradient>
        </defs>

        {/* Subtle Dark Ambient PCB Lattice (present from 00:00) */}
        <g stroke="rgba(34,211,238,0.12)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 38 0 V 170 L 108 240 H 158" />
          <path d="M 352 0 V 165 L 282 235 H 232" />
          <path d="M 0 155 H 68 L 122 209" />
          <path d="M 390 155 H 322 L 268 209" />
          <path d="M 0 315 H 82 L 132 365" />
          <path d="M 390 315 H 308 L 258 365" />
          <path d="M 0 515 H 82 L 132 465" />
          <path d="M 390 515 H 308 L 258 465" />
          <path d="M 42 844 V 665 L 112 595 H 158" />
          <path d="M 348 844 V 665 L 278 595 H 232" />
          <circle cx="195" cy="410" r="102" strokeDasharray="6 6" opacity="0.55" />
        </g>

        {/* Active Neon-Cyan Circuit Traces Shooting Inward from Top, Bottom, Left, Right */}
        <g
          filter="url(#neonGlow)"
          stroke="url(#cTrace)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Top edge -> center hub */}
          <path d="M 78 0 V 140 L 138 200 V 315" className="animate-leakx-circuit" />
          <path d="M 148 0 V 95 L 166 113 V 302" className="animate-leakx-circuit" style={{ animationDelay: '60ms' }} />
          <path d="M 195 0 V 118 L 210 133 V 298" className="animate-leakx-circuit" style={{ animationDelay: '100ms' }} />
          <path d="M 312 0 V 136 L 252 196 V 315" className="animate-leakx-circuit" style={{ animationDelay: '130ms' }} />

          {/* Left edge -> center hub */}
          <path d="M 0 232 H 76 L 134 290 H 158" className="animate-leakx-circuit" style={{ animationDelay: '90ms' }} />
          <path d="M 0 388 H 64 L 96 410 H 116" className="animate-leakx-circuit" style={{ animationDelay: '150ms' }} />
          <path d="M 0 470 H 86 L 128 428" className="animate-leakx-circuit" style={{ animationDelay: '190ms' }} />
          <path d="M 0 582 H 84 L 138 528" className="animate-leakx-circuit" style={{ animationDelay: '240ms' }} />

          {/* Right edge -> center hub */}
          <path d="M 390 232 H 314 L 256 290 H 232" className="animate-leakx-circuit" style={{ animationDelay: '110ms' }} />
          <path d="M 390 388 H 326 L 294 410 H 274" className="animate-leakx-circuit" style={{ animationDelay: '170ms' }} />
          <path d="M 390 470 H 304 L 262 428" className="animate-leakx-circuit" style={{ animationDelay: '210ms' }} />
          <path d="M 390 582 H 306 L 252 528" className="animate-leakx-circuit" style={{ animationDelay: '260ms' }} />

          {/* Bottom edge -> center hub */}
          <path d="M 86 844 V 692 L 146 632 V 512" className="animate-leakx-circuit" style={{ animationDelay: '160ms' }} />
          <path d="M 162 844 V 735 L 178 719 V 525" className="animate-leakx-circuit" style={{ animationDelay: '210ms' }} />
          <path d="M 228 844 V 720 L 212 704 V 525" className="animate-leakx-circuit" style={{ animationDelay: '230ms' }} />
          <path d="M 304 844 V 692 L 244 632 V 512" className="animate-leakx-circuit" style={{ animationDelay: '270ms' }} />
        </g>

        {/* Glowing Circuit Junction Pads / Nodes */}
        <g
          fill="#67E8F9"
          filter="url(#neonGlow)"
          className={`transition-opacity duration-700 ${phase === 'circuits' ? 'opacity-75' : 'opacity-100'}`}
        >
          <circle cx="138" cy="200" r="2.8" />
          <circle cx="166" cy="113" r="2.2" />
          <circle cx="252" cy="196" r="2.8" />
          <circle cx="76" cy="232" r="2.4" />
          <circle cx="314" cy="232" r="2.4" />
          <circle cx="96" cy="410" r="2.8" />
          <circle cx="294" cy="410" r="2.8" />
          <circle cx="86" cy="470" r="2.2" />
          <circle cx="304" cy="470" r="2.2" />
          <circle cx="146" cy="632" r="2.8" />
          <circle cx="244" cy="632" r="2.8" />
          <circle cx="138" cy="528" r="2.4" />
          <circle cx="252" cy="528" r="2.4" />
        </g>
      </svg>

      {/* Center Exact LEAKX Logo Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center -mt-6">
        {/* Charging Neon Energy Rings during Outline Phase */}
        <div
          className={`absolute w-52 h-52 rounded-full border border-cyan-300/50 transition-all duration-700 ease-out pointer-events-none ${
            phase === 'outline'
              ? 'scale-100 opacity-95 shadow-[0_0_45px_rgba(34,211,238,0.45)]'
              : phase === 'ignite'
                ? 'scale-125 opacity-0'
                : 'scale-50 opacity-0'
          }`}
        />
        <div
          className={`absolute w-40 h-40 rounded-full border border-cyan-200/35 transition-all duration-700 ease-out pointer-events-none ${
            phase === 'outline' ? 'scale-105 opacity-80' : 'scale-75 opacity-0'
          }`}
        />

        {/* Neon Halo Behind Logo in Ignite Phase (smooth opacity/scale, zero filter jump) */}
        <div
          className={`absolute w-64 h-64 rounded-full pointer-events-none transition-all duration-700 ease-out ${
            phase === 'ignite' ? 'opacity-90 scale-100' : phase === 'outline' ? 'opacity-40 scale-90' : 'opacity-0 scale-75'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(103,232,249,0.28) 0%, rgba(34,211,238,0.12) 45%, rgba(2,8,14,0) 70%)',
          }}
        />

        {/* Outer Composited Motion Wrapper (animates only opacity + transform for zero flicker) */}
        <div
          className={`relative transition-[opacity,transform] duration-700 ease-out will-change-transform ${
            phase === 'circuits'
              ? 'opacity-0 scale-90'
              : phase === 'outline'
                ? 'opacity-80 scale-95'
                : 'opacity-100 scale-105'
          }`}
        >
          {/* Constant Dark-Stage Neon Cyan Illumination Filter on Exact Unmodified LeakXLogo */}
          <div
            style={{
              filter: 'invert(1) hue-rotate(180deg) brightness(1.2) contrast(1.22)',
              mixBlendMode: 'screen',
            }}
          >
            <LeakXLogo size="xl" showText={true} />
          </div>
        </div>
      </div>

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={triggerFinish}
        className="absolute bottom-7 right-6 z-20 px-4 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-cyan-400/30 text-cyan-100/85 hover:text-white text-xs font-semibold backdrop-blur-md cursor-pointer active:scale-95 transition-all"
      >
        Skip
      </button>
    </div>
  );
};
