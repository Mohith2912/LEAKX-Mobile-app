import React, { useEffect, useRef, useState } from 'react';
import leakxMarkImg from '../../assets/images/leakx-mark-transparent.png';
import leakxWordmarkImg from '../../assets/images/leakx-wordmark-dark.png';

interface SplashScreenProps {
  onFinish: () => void;
}

type IntroPhase =
  | 'enter'      // Stage 1: Centered X fades/scales in
  | 'morph'      // Stage 2: Smooth +90deg Smart Animate cross-rotation morph
  | 'settle'     // Stage 3: Rotates smoothly back to upright X
  | 'emerge'     // Stage 4: X slides left while LEAKX emerges smoothly to the right
  | 'exit';      // Stage 5: Smooth transition into Welcome screen

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finishedRef = useRef(false);

  const [phase, setPhase] = useState<IntroPhase>('enter');
  const [isVisible, setIsVisible] = useState(false);

  const triggerFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinishRef.current();
  };

  // Smooth Figma Flow 8 (1117:1247 -> 1117:1248 -> 2133:2 -> 1151:1126) Smart Animate Timeline (2100ms)
  useEffect(() => {
    const t0 = requestAnimationFrame(() => setIsVisible(true));
    const tMorph = setTimeout(() => setPhase('morph'), 320);
    const tSettle = setTimeout(() => setPhase('settle'), 780);
    const tEmerge = setTimeout(() => setPhase('emerge'), 1060);
    const tExit = setTimeout(() => setPhase('exit'), 1740);
    const tFinish = setTimeout(() => triggerFinish(), 2100);

    return () => {
      cancelAnimationFrame(t0);
      clearTimeout(tMorph);
      clearTimeout(tSettle);
      clearTimeout(tEmerge);
      clearTimeout(tExit);
      clearTimeout(tFinish);
    };
  }, []);

  const isRotated = phase === 'morph';
  const isEmerged = phase === 'emerge' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: isExiting
          ? 'linear-gradient(180deg, #060B18 0%, #091326 55%, #0B172E 100%)'
          : '#04070B',
        transition: 'background 450ms ease-out, opacity 420ms ease-out',
        opacity: isExiting ? 0 : 1,
      }}
    >
      {/* Subtle Ambient Teal Mist + Concentric Signal Halo */}
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 rounded-full pointer-events-none transition-opacity duration-500 ease-out"
        style={{
          opacity: isEmerged ? 0.34 : 0.18,
          background:
            'radial-gradient(circle, rgba(8,145,178,0.28) 0%, rgba(8,145,178,0.08) 46%, rgba(4,7,11,0) 74%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute w-44 h-44 rounded-full border border-[#0891B2]/25 pointer-events-none transition-all duration-700 ease-out"
        style={{
          opacity: isEmerged ? 0 : isRotated ? 0.65 : 0.3,
          transform: isEmerged ? 'scale(1.35)' : isRotated ? 'scale(1.12)' : 'scale(0.92)',
        }}
      />

      {/* Centered Flex Lockup Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full px-6">
        <div
          className="relative flex items-center justify-center gap-3"
          style={{
            height: 72,
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'scale(1)' : 'scale(0.88)',
            transition:
              'opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Official LEAKX "X" Emblem (Rotates +90deg -> 0deg -> Slides cleanly into flex lockup) */}
          <div
            className="relative w-[56px] h-[50px] shrink-0 flex items-center justify-center"
            style={{
              transform: isEmerged
                ? 'translateX(0px) rotate(0deg) scale(1)'
                : isRotated
                  ? 'translateX(66px) rotate(90deg) scale(1.06)'
                  : 'translateX(66px) rotate(0deg) scale(1)',
              transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <img
              src={leakxMarkImg}
              alt="LEAKX X Mark"
              className="w-full h-full object-contain pointer-events-none select-none"
              style={{ filter: 'brightness(1.18) saturate(1.12)' }}
            />
          </div>

          {/* Emerging LEAKX Wordmark */}
          <div
            className="flex items-center overflow-hidden shrink-0"
            style={{
              width: 132,
              height: 40,
              opacity: isEmerged ? 1 : 0,
              transform: isEmerged ? 'translateX(0px)' : 'translateX(-18px)',
              clipPath: isEmerged ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
              transition:
                'opacity 440ms cubic-bezier(0.22, 1, 0.36, 1) 60ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 30ms, clip-path 520ms cubic-bezier(0.22, 1, 0.36, 1) 30ms',
            }}
          >
            <img
              src={leakxWordmarkImg}
              alt="LEAKX"
              className="w-full h-auto object-contain select-none pointer-events-none"
              style={{ filter: 'brightness(1.78) contrast(1.12)' }}
            />
          </div>
        </div>

        <p
          className="font-mono-tech text-[10px] tracking-[0.22em] text-[#0891B2] uppercase mt-3"
          style={{
            opacity: isEmerged ? 0.95 : 0,
            transform: isEmerged ? 'translateY(0px)' : 'translateY(6px)',
            transition: 'opacity 420ms ease 140ms, transform 420ms ease 140ms',
          }}
        >
          SMART LPG SAFETY ECOSYSTEM
        </p>
      </div>

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={triggerFinish}
        className="absolute bottom-7 right-6 z-20 min-h-[38px] px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-[#0891B2]/40 text-white/85 hover:text-white text-[11px] font-display font-semibold cursor-pointer active:scale-95 transition-transform"
      >
        Skip
      </button>
    </div>
  );
};
