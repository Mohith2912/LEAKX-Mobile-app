import React, { useEffect, useRef, useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

interface TracePath {
  points: Array<[number, number]>;
  delay: number;
  duration: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finishedRef = useRef(false);

  const [logoVisible, setLogoVisible] = useState(false);
  const [gridVisible, setGridVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  const triggerFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinishRef.current();
  };

  // Continuous 60fps Canvas Circuit Board + Traveling Neon Pulses + Ambient Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    // Normalized (0..1) circuit traces converging cleanly from all edges toward center hub
    const traces: TracePath[] = [
      // Top edge
      { points: [[0.18, 0], [0.18, 0.16], [0.34, 0.26], [0.34, 0.37]], delay: 0, duration: 1150 },
      { points: [[0.38, 0], [0.38, 0.11], [0.43, 0.15], [0.43, 0.35]], delay: 90, duration: 1100 },
      { points: [[0.52, 0], [0.52, 0.13], [0.55, 0.16], [0.55, 0.34]], delay: 140, duration: 1100 },
      { points: [[0.82, 0], [0.82, 0.16], [0.66, 0.26], [0.66, 0.37]], delay: 60, duration: 1150 },
      // Left edge
      { points: [[0, 0.25], [0.19, 0.25], [0.31, 0.34], [0.37, 0.34]], delay: 110, duration: 1100 },
      { points: [[0, 0.44], [0.15, 0.44], [0.24, 0.47], [0.31, 0.47]], delay: 180, duration: 1050 },
      { points: [[0, 0.56], [0.21, 0.56], [0.32, 0.50]], delay: 220, duration: 1050 },
      { points: [[0, 0.70], [0.22, 0.70], [0.35, 0.60]], delay: 260, duration: 1100 },
      // Right edge
      { points: [[1, 0.25], [0.81, 0.25], [0.69, 0.34], [0.63, 0.34]], delay: 130, duration: 1100 },
      { points: [[1, 0.44], [0.85, 0.44], [0.76, 0.47], [0.69, 0.47]], delay: 200, duration: 1050 },
      { points: [[1, 0.56], [0.79, 0.56], [0.68, 0.50]], delay: 240, duration: 1050 },
      { points: [[1, 0.70], [0.78, 0.70], [0.65, 0.60]], delay: 280, duration: 1100 },
      // Bottom edge
      { points: [[0.22, 1], [0.22, 0.82], [0.36, 0.72], [0.36, 0.60]], delay: 170, duration: 1150 },
      { points: [[0.42, 1], [0.42, 0.87], [0.46, 0.83], [0.46, 0.62]], delay: 230, duration: 1100 },
      { points: [[0.58, 1], [0.58, 0.86], [0.54, 0.82], [0.54, 0.62]], delay: 250, duration: 1100 },
      { points: [[0.78, 1], [0.78, 0.82], [0.64, 0.72], [0.64, 0.60]], delay: 290, duration: 1150 },
    ];

    const particles = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 0.9 + (i % 3) * 0.5,
      speed: 0.015 + (i % 4) * 0.007,
      alpha: 0.2 + (i % 4) * 0.14,
    }));

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = now - startTime;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // 1. Subtle static PCB lattice base
      ctx.lineWidth = 1 * dpr;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.10)';
      for (const trace of traces) {
        ctx.beginPath();
        trace.points.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px * w, py * h);
          else ctx.lineTo(px * w, py * h);
        });
        ctx.stroke();
      }

      // 2. Smooth progressing neon-cyan circuit lines + leading energy head
      for (const trace of traces) {
        const rawT = Math.max(0, Math.min(1, (elapsed - trace.delay) / trace.duration));
        if (rawT <= 0) continue;
        const t = easeOutCubic(rawT);

        // Compute total length of segments
        const segLengths: number[] = [];
        let totalLen = 0;
        for (let i = 0; i < trace.points.length - 1; i++) {
          const dx = (trace.points[i + 1][0] - trace.points[i][0]) * w;
          const dy = (trace.points[i + 1][1] - trace.points[i][1]) * h;
          const len = Math.hypot(dx, dy);
          segLengths.push(len);
          totalLen += len;
        }

        const targetLen = totalLen * t;
        let drawn = 0;
        let headX = trace.points[0][0] * w;
        let headY = trace.points[0][1] * h;

        // Soft fade out of trace intensity slightly after logo ignites so logo takes focus
        const settleFade = elapsed > 1800 ? Math.max(0.32, 1 - (elapsed - 1800) / 1800) : 1;

        ctx.beginPath();
        ctx.moveTo(headX, headY);

        for (let i = 0; i < segLengths.length; i++) {
          const segLen = segLengths[i];
          const [x1, y1] = [trace.points[i][0] * w, trace.points[i][1] * h];
          const [x2, y2] = [trace.points[i + 1][0] * w, trace.points[i + 1][1] * h];

          if (drawn + segLen <= targetLen) {
            ctx.lineTo(x2, y2);
            headX = x2;
            headY = y2;
            drawn += segLen;
          } else {
            const rem = Math.max(0, (targetLen - drawn) / segLen);
            headX = x1 + (x2 - x1) * rem;
            headY = y1 + (y2 - y1) * rem;
            ctx.lineTo(headX, headY);
            break;
          }
        }

        ctx.strokeStyle = `rgba(34, 211, 238, ${0.72 * settleFade})`;
        ctx.lineWidth = 1.6 * dpr;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Traveling bright cyan spark at leading tip
        if (rawT < 0.99) {
          const grad = ctx.createRadialGradient(headX, headY, 0, headX, headY, 8 * dpr);
          grad.addColorStop(0, 'rgba(207, 250, 254, 0.95)');
          grad.addColorStop(0.45, 'rgba(34, 211, 238, 0.6)');
          grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(headX, headY, 8 * dpr, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Illuminated terminal pad
          ctx.fillStyle = `rgba(103, 232, 249, ${0.8 * settleFade})`;
          ctx.beginPath();
          ctx.arc(headX, headY, 2.4 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Drifting luminous ambient micro-particles
      if (elapsed > 1100) {
        const pAlphaScale = Math.min(1, (elapsed - 1100) / 800);
        for (const p of particles) {
          const py = ((p.y - (elapsed / 1000) * p.speed + 10) % 1) * h;
          const px = p.x * w;
          ctx.fillStyle = `rgba(103, 232, 249, ${p.alpha * pAlphaScale})`;
          ctx.beginPath();
          ctx.arc(px, py, p.r * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Smooth, continuous choreography timers
  useEffect(() => {
    const tGrid = setTimeout(() => setGridVisible(true), 450);
    const tLogo = setTimeout(() => setLogoVisible(true), 650);
    const tExit = setTimeout(() => setExiting(true), 2550);
    const tFinish = setTimeout(() => triggerFinish(), 3000);

    return () => {
      clearTimeout(tGrid);
      clearTimeout(tLogo);
      clearTimeout(tExit);
      clearTimeout(tFinish);
    };
  }, []);

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-b from-[#040914] via-[#060E1F] to-[#081326] text-white flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* 60fps Hardware-Smooth Circuit Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Smooth Core Radial Bloom */}
      <div
        className="absolute w-80 h-80 rounded-full pointer-events-none transition-[transform,opacity] duration-1000 ease-out will-change-transform"
        style={{
          transform: logoVisible ? 'scale(1.18)' : 'scale(0.45)',
          opacity: logoVisible ? 0.95 : 0.15,
          background:
            'radial-gradient(circle, rgba(34,211,238,0.34) 0%, rgba(6,182,212,0.14) 44%, rgba(2,8,14,0) 74%)',
        }}
      />

      {/* 3D Perspective Cyber Floor Grid + Horizon Glow */}
      <div
        className={`absolute bottom-0 inset-x-0 h-[38%] pointer-events-none transition-opacity duration-1000 ease-out ${
          gridVisible ? 'opacity-65' : 'opacity-0'
        }`}
      >
        <div
          className="absolute top-[26%] inset-x-6 h-px"
          style={{
            background:
              'linear-gradient(90deg, rgba(34,211,238,0) 0%, rgba(34,211,238,0.5) 50%, rgba(34,211,238,0) 100%)',
          }}
        />
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(34,211,238,0.26) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.26) 1px, transparent 1px)',
            backgroundSize: '34px 24px',
            transform: 'perspective(320px) rotateX(64deg) scale(1.45)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 92%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 92%)',
          }}
        />
      </div>

      {/* Exact Current Application LEAKX Logo (Subtle Concentric Halo + Smooth Reveal) */}
      <div className="relative z-10 flex flex-col items-center justify-center -mt-4">
        <div
          className="absolute w-52 h-52 rounded-full border border-cyan-400/15 pointer-events-none transition-all duration-1000 ease-out"
          style={{
            opacity: logoVisible ? 0.75 : 0,
            transform: logoVisible ? 'scale(1)' : 'scale(0.6)',
          }}
        />
        <div
          className="absolute w-36 h-36 rounded-full border border-cyan-300/20 pointer-events-none transition-all duration-1000 ease-out delay-75"
          style={{
            opacity: logoVisible ? 0.9 : 0,
            transform: logoVisible ? 'scale(1)' : 'scale(0.65)',
          }}
        />
        <div
          className="will-change-transform"
          style={{
            opacity: logoVisible ? 1 : 0,
            transform: logoVisible ? 'scale(1) translateY(0px)' : 'scale(0.86) translateY(8px)',
            transition: 'opacity 850ms cubic-bezier(0.22, 1, 0.36, 1), transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div
            style={{
              filter: 'invert(1) hue-rotate(180deg) brightness(0.96) contrast(1.42)',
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
