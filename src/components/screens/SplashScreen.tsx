import React, { useEffect, useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import {
  Radio,
  Sliders,
  Scale,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Wifi,
  Bluetooth,
  Signal,
} from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  // stage 0: Massive X materializes; stage 1: LEAK emerges from after X; stage 2: Full ecosystem active
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [selectedNode, setSelectedNode] = useState<'sensor' | 'regulator' | 'stand'>('sensor');
  const [userInteracted, setUserInteracted] = useState(false);
  const [exiting, setExiting] = useState(false);

  const startSequence = () => {
    setStage(0);
    setExiting(false);
  };

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 950);
    const t2 = setTimeout(() => setStage(2), 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [stage === 0]);

  useEffect(() => {
    if (userInteracted) return;
    const exitTimer = setTimeout(() => setExiting(true), 4800);
    const finishTimer = setTimeout(() => onFinish(), 5200);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [userInteracted, onFinish]);

  const nodeDetails = {
    sensor: {
      title: 'Bluetooth Gas Sensor',
      metric: '12 ppm • Air: Good',
      desc: 'Continuously monitors kitchen air and fires an instant BLE cut-off signal on leak detection.',
    },
    regulator: {
      title: 'Smart Gas Regulator',
      metric: '0.3s Auto Cut-Off',
      desc: 'Receives the sensor signal and isolates LPG supply with physical valve-closure confirmation.',
    },
    stand: {
      title: 'Smart Cylinder Stand',
      metric: '9.5 kg (67%) • 25d left',
      desc: 'Measures cylinder weight minus tare weight to track real consumption and predict empty date.',
    },
  };

  return (
    <div
      className={`relative w-full h-full bg-[#050A14] text-white flex flex-col justify-between px-5 py-5 overflow-hidden select-none transition-opacity duration-400 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Volumetric Ambient Glow */}
      <div className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/4 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

      {/* Top Controls */}
      <div className="flex items-center justify-between z-10">
        <button
          type="button"
          onClick={() => {
            setUserInteracted(true);
            startSequence();
          }}
          className="surface-glass-dark min-h-[38px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200 hover:text-white cursor-pointer active:scale-95 transition-transform"
        >
          <RotateCcw size={12} />
          <span>Replay</span>
        </button>

        <button
          type="button"
          onClick={onFinish}
          className="surface-glass-dark min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold text-white/90 hover:text-white cursor-pointer active:scale-95 transition-transform flex items-center gap-1"
        >
          <span>{userInteracted ? 'Enter App' : 'Skip'}</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Massive "X" -> "LEAKX" Emergence Stage */}
      <div className="flex-1 flex flex-col items-center justify-center z-10 my-2">
        {/* Massive Sculptural X Emblem */}
        <div className="relative flex items-center justify-center mb-5">
          <div
            className={`absolute w-48 h-48 rounded-full border border-cyan-400/20 transition-all duration-700 ${
              stage >= 1 ? 'scale-105 opacity-100' : 'scale-75 opacity-40'
            }`}
          />
          <div
            className="absolute w-40 h-40 rounded-full border border-dashed border-emerald-300/30 animate-spin"
            style={{ animationDuration: '12s' }}
          />
          <div className="surface-glass-dark w-28 h-28 rounded-[28px] flex items-center justify-center relative overflow-hidden shadow-[0_0_60px_rgba(6,182,212,0.35)]">
            {/* Precision X Blades */}
            <svg viewBox="0 0 100 100" className="w-20 h-20 absolute opacity-35">
              <defs>
                <linearGradient id="xBlade" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <line x1="16" y1="16" x2="84" y2="84" stroke="url(#xBlade)" strokeWidth="10" strokeLinecap="round" />
              <line x1="84" y1="16" x2="16" y2="84" stroke="url(#xBlade)" strokeWidth="10" strokeLinecap="round" />
            </svg>
            <div className="relative z-10 animate-leakx-rotate">
              <LeakXLogo size="sm" showText={false} />
            </div>
          </div>
        </div>

        {/* Title Emerging From After the X */}
        <div className="flex items-center justify-center overflow-hidden px-3 py-1">
          <div className="flex items-baseline">
            <span
              className={`font-display text-4xl font-bold tracking-[0.14em] text-white transition-all duration-700 ease-out ${
                stage >= 1
                  ? 'max-w-[180px] opacity-100 translate-x-0 mr-0.5'
                  : 'max-w-0 opacity-0 translate-x-8 overflow-hidden'
              }`}
              style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
            >
              LEAK
            </span>
            <span
              className={`font-display text-5xl font-extrabold bg-gradient-to-br from-cyan-300 via-teal-300 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(34,211,238,0.65)] transition-all duration-700 ${
                stage === 0 ? 'scale-125' : 'scale-100'
              }`}
            >
              X
            </span>
          </div>
        </div>

        {/* Tagline Reveal */}
        <p
          className={`text-[11px] font-semibold tracking-[0.22em] uppercase text-cyan-300/90 mt-1 mb-5 transition-all duration-700 ${
            stage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          Smart LPG Safety Ecosystem
        </p>

        {/* Interactive 3-Node Protection Showcase */}
        <div
          className={`w-full surface-glass-dark rounded-3xl p-3.5 space-y-3 transition-all duration-700 ${
            stage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-300">
            <span>TAP NODE TO INSPECT</span>
            <span className="text-emerald-400 font-semibold">INTERACTIVE</span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setUserInteracted(true);
                setSelectedNode('sensor');
              }}
              className={`rounded-2xl p-2 text-center border cursor-pointer transition-all ${
                selectedNode === 'sensor'
                  ? 'bg-sky-500/25 border-sky-400 shadow-[0_0_18px_rgba(56,189,248,0.3)]'
                  : 'bg-white/5 border-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <Radio size={16} className="mx-auto text-sky-300 mb-1" />
              <p className="text-[10px] font-bold text-white">Sensor</p>
            </button>

            <ArrowRight size={13} className="text-cyan-400 animate-leakx-signal" />

            <button
              type="button"
              onClick={() => {
                setUserInteracted(true);
                setSelectedNode('regulator');
              }}
              className={`rounded-2xl p-2 text-center border cursor-pointer transition-all ${
                selectedNode === 'regulator'
                  ? 'bg-emerald-500/25 border-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.3)]'
                  : 'bg-white/5 border-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <Sliders size={16} className="mx-auto text-emerald-300 mb-1" />
              <p className="text-[10px] font-bold text-white">Regulator</p>
            </button>

            <ArrowRight size={13} className="text-emerald-400 animate-leakx-signal" />

            <button
              type="button"
              onClick={() => {
                setUserInteracted(true);
                setSelectedNode('stand');
              }}
              className={`rounded-2xl p-2 text-center border cursor-pointer transition-all ${
                selectedNode === 'stand'
                  ? 'bg-indigo-500/25 border-indigo-400 shadow-[0_0_18px_rgba(99,102,241,0.3)]'
                  : 'bg-white/5 border-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <Scale size={16} className="mx-auto text-indigo-300 mb-1" />
              <p className="text-[10px] font-bold text-white">Stand</p>
            </button>
          </div>

          {/* Selected Node Detail Card */}
          <div className="rounded-2xl bg-white/10 border border-white/10 p-2.5 text-left">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="font-display text-xs font-bold text-white">{nodeDetails[selectedNode].title}</span>
              <span className="font-mono-tech text-[10px] text-cyan-300">{nodeDetails[selectedNode].metric}</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">{nodeDetails[selectedNode].desc}</p>
          </div>

          {/* 3 Supported Channels */}
          <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1"><Wifi size={11} className="text-emerald-400" /> Internet</span>
            <span className="inline-flex items-center gap-1"><Bluetooth size={11} className="text-sky-400" /> Bluetooth</span>
            <span className="inline-flex items-center gap-1"><Signal size={11} className="text-indigo-400" /> SIM / GSM</span>
          </div>
        </div>
      </div>

      {/* Bottom Enter / Status Bar */}
      <div className="z-10 space-y-2">
        <button
          type="button"
          onClick={onFinish}
          className="surface-clay-dark w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <ShieldCheck size={16} />
          <span>Launch Smart Dashboard</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
