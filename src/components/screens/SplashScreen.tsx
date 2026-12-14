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

  // Exact Figma Flow 8 (1117:1247 -> 1117:1248 -> 2133:2 -> 1151:1126) Smart Animate Timeline
  useEffect(() => {
    const t0 = requestAnimationFrame(() => setIsVisible(true));
    const tMorph = setTimeout(() => setPhase('morph'), 480);
    const tSettle = setTimeout(() => setPhase('settle'), 1120);
    const tEmerge = setTimeout(() => setPhase('emerge'), 1580);
    const tExit = setTimeout(() => setPhase('exit'), 2580);
    const tFinish = setTimeout(() => triggerFinish(), 3020);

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
      {/* Subtle Ambient Teal Mist */}
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none transition-opacity duration-700 ease-out"
        style={{
          opacity: isEmerged ? 0.28 : 0.14,
          background:
            'radial-gradient(circle, rgba(34,211,238,0.22) 0%, rgba(0,167,181,0.07) 48%, rgba(4,7,11,0) 75%)',
        }}
      />

      {/* Centered Lockup Stage */}
      <div className="relative z-10 flex items-center justify-center w-full px-6">
        <div
          className="relative flex items-center justify-center"
          style={{
            height: 76,
            width: 240,
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'scale(1)' : 'scale(0.84)',
            transition:
              'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Emerging LEAKX Wordmark (masked & gliding right out from behind X) */}
          <div
            className="absolute flex items-center"
            style={{
              left: 84,
              width: 146,
              height: 44,
              opacity: isEmerged ? 1 : 0,
              transform: isEmerged ? 'translateX(0px)' : 'translateX(-34px)',
              clipPath: isEmerged ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
              transition:
                'opacity 520ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 40ms, clip-path 620ms cubic-bezier(0.22, 1, 0.36, 1) 40ms',
            }}
          >
            <img
              src={leakxWordmarkImg}
              alt="LEAKX"
              className="w-full h-auto object-contain select-none pointer-events-none"
              style={{ filter: 'brightness(1.72) contrast(1.12)' }}
            />
          </div>

          {/* Faint Counter-Rotating Ghost Echo during Figma 90deg Cross-Rotate Morph */}
          <img
            src={leakxMarkImg}
            alt=""
            aria-hidden="true"
            className="absolute w-[62px] h-[54px] object-contain pointer-events-none select-none"
            style={{
              left: '50%',
              marginLeft: -31,
              opacity: isRotated ? 0.42 : 0,
              transform: isRotated ? 'rotate(-18deg) scale(1.06)' : 'rotate(0deg) scale(0.95)',
              filter: 'brightness(1.12) saturate(1.08)',
              transition:
                'opacity 380ms ease-in-out, transform 560ms cubic-bezier(0.45, 0, 0.55, 1)',
            }}
          />

          {/* Primary Official LEAKX "X" Emblem (Rotates +90deg -> Back to 0deg -> Slides Left) */}
          <img
            src={leakxMarkImg}
            alt="LEAKX X Mark"
            className="absolute w-[62px] h-[54px] object-contain pointer-events-none select-none"
            style={{
              left: '50%',
              marginLeft: -31,
              opacity: 0.96,
              filter: 'brightness(1.16) saturate(1.1)',
              transform: isEmerged
                ? 'translateX(-76px) rotate(0deg) scale(1)'
                : isRotated
                  ? 'translateX(0px) rotate(90deg) scale(1.06)'
                  : 'translateX(0px) rotate(0deg) scale(1)',
              transition:
                'transform 580ms cubic-bezier(0.25, 1, 0.35, 1), filter 400ms ease',
            }}
          />
        </div>
      </div>

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={triggerFinish}
        className="absolute bottom-7 right-6 z-20 px-4 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-[#0891B2]/35 text-white/80 hover:text-white text-[11px] font-display font-semibold cursor-pointer active:scale-95 transition-all"
      >
        Skip
      </button>
    </div>
  );
};
