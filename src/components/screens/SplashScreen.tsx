import React, { useEffect, useRef, useState } from 'react';
import leakxMarkImg from '../../assets/images/leakx-mark-transparent.png';
import leakxWordmarkImg from '../../assets/images/leakx-wordmark-dark.png';

interface SplashScreenProps {
  onFinish: () => void;
}

type IntroPhase =
  | 'enter'      // Stage 1: Centered X appears rotated
  | 'morph'      // Stage 2: Smooth clockwise cross-rotation morph
  | 'emerge'     // Stage 3: X straightens & shifts left while LEAKX emerges right
  | 'stack'      // Stage 4: Settles into centered stacked X + LEAKX lockup
  | 'exit';      // Stage 5: Smooth fade transition into Welcome screen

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

  // Intro choreography matching client MP4 reference (rotated X -> flip -> [X] LEAKX -> stacked lockup -> fade)
  useEffect(() => {
    const t0 = requestAnimationFrame(() => setIsVisible(true));
    const tMorph = setTimeout(() => setPhase('morph'), 360);
    const tEmerge = setTimeout(() => setPhase('emerge'), 880);
    const tStack = setTimeout(() => setPhase('stack'), 1580);
    const tExit = setTimeout(() => setPhase('exit'), 2320);
    const tFinish = setTimeout(() => triggerFinish(), 2740);

    return () => {
      cancelAnimationFrame(t0);
      clearTimeout(tMorph);
      clearTimeout(tEmerge);
      clearTimeout(tStack);
      clearTimeout(tExit);
      clearTimeout(tFinish);
    };
  }, []);

  const isMorphing = phase === 'morph';
  const isEmerged = phase === 'emerge';
  const isStacked = phase === 'stack' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        backgroundColor: isExiting ? '#08111E' : '#000000',
        transition: 'background-color 450ms ease-out, opacity 420ms ease-out',
        opacity: isExiting ? 0 : 1,
      }}
    >
      {/* Centered Animated Lockup Stage (zero circular rings, zero glow blobs) */}
      <div className="relative z-10 flex items-center justify-center w-full px-6">
        <div
          className="relative flex items-center justify-center w-[240px] h-[140px]"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'scale(1)' : 'scale(0.86)',
            transition:
              'opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Official LEAKX "X" Emblem (rotates -> shifts left as wordmark emerges -> settles centered above wordmark) */}
          <img
            src={leakxMarkImg}
            alt="LEAKX X Mark"
            className="absolute w-[66px] h-[58px] object-contain pointer-events-none select-none"
            style={{
              filter: 'brightness(1.18) saturate(1.1)',
              transform: isStacked
                ? 'translate(0px, -24px) rotate(0deg) scale(1.04)'
                : isEmerged
                  ? 'translate(-66px, 0px) rotate(0deg) scale(1)'
                  : isMorphing
                    ? 'translate(0px, 0px) rotate(90deg) scale(1.04)'
                    : 'translate(0px, 0px) rotate(-32deg) scale(1)',
              transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

          {/* Pure-White LEAKX Wordmark (emerges right of X, then glides centered below X) */}
          <div
            className="absolute flex items-center justify-center overflow-hidden"
            style={{
              width: 136,
              height: 34,
              opacity: isEmerged || isStacked ? 1 : 0,
              transform: isStacked
                ? 'translate(0px, 32px) scale(1.06)'
                : isEmerged
                  ? 'translate(42px, 0px) scale(1)'
                  : 'translate(14px, 0px) scale(0.96)',
              clipPath:
                isEmerged || isStacked ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
              transition:
                'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <img
              src={leakxWordmarkImg}
              alt="LEAKX"
              className="w-full h-auto object-contain select-none pointer-events-none"
              style={{ filter: 'brightness(0) invert(1)' }}
            />
          </div>
        </div>
      </div>

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={triggerFinish}
        className="absolute bottom-7 right-6 z-20 min-h-[38px] px-4 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/20 text-white/85 hover:text-white text-[12px] font-display font-semibold tracking-[0.02em] cursor-pointer active:scale-95 transition-colors"
      >
        Skip
      </button>
    </div>
  );
};
