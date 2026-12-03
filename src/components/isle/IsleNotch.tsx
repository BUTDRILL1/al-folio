'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { BotAvatar, type BotShape, type BotPalette, type BotMood } from './BotAvatar';

export interface IsleNotchProps {
  variant?: 'hero' | 'header';
  shape?: BotShape;
  palette?: BotPalette;
  mood?: BotMood;
  topicLabel?: string;
  className?: string;
}

const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 30000);
  return () => clearInterval(t);
};

const getSnapshot = () => {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  return `${days[now.getDay()]} ${hh}:${mm}`;
};

const getServerSnapshot = () => 'Wed 13:04';

// Exact 12 rising bolts/sparks geometry inspired by ~/Desktop/isle-xfce/ui/lightning.js
const BOLTS = [
  { left: '8%', delay: '0s', dur: '3.4s', bolt: true },
  { left: '16%', delay: '-1.1s', dur: '2.9s', bolt: false },
  { left: '24%', delay: '-2.3s', dur: '3.7s', bolt: true },
  { left: '33%', delay: '-0.6s', dur: '3.1s', bolt: false },
  { left: '42%', delay: '-1.8s', dur: '3.5s', bolt: true },
  { left: '51%', delay: '-2.7s', dur: '2.8s', bolt: true },
  { left: '60%', delay: '-0.4s', dur: '3.6s', bolt: false },
  { left: '68%', delay: '-1.5s', dur: '3.2s', bolt: true },
  { left: '76%', delay: '-2.1s', dur: '2.7s', bolt: true },
  { left: '84%', delay: '-0.9s', dur: '3.4s', bolt: false },
  { left: '91%', delay: '-2.5s', dur: '3.0s', bolt: true },
  { left: '47%', delay: '-1.3s', dur: '3.8s', bolt: false },
];

export const IsleNotch = React.forwardRef<HTMLDivElement, IsleNotchProps>(
  (
    {
      variant = 'hero',
      shape = 'hexagon',
      palette = 'purple',
      mood = 'idle',
      topicLabel,
      className = '',
    },
    ref
  ) => {
    const [expanded, setExpanded] = useState(false);
    const clock = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const [day, time] = clock.split(' ');
    const isHero = variant === 'hero';

    return (
      <div ref={ref} className={`relative inline-flex flex-col items-center ${className}`}>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label="Isle XFCE Notch"
          className={`group relative flex items-center overflow-hidden rounded-full bg-[#111114]/95 transition-transform duration-200 hover:scale-[1.015] active:scale-[0.985] cursor-pointer select-none ${
            isHero ? 'h-12 gap-3.5 px-4' : 'h-9 gap-2.5 px-3'
          }`}
          style={{
            boxShadow: isHero
              ? '0 0 0 1.5px rgba(191,90,242,0.85), 0 0 26px -4px rgba(191,90,242,0.55), 0 14px 36px rgba(0,0,0,0.75)'
              : '0 0 0 1.25px rgba(191,90,242,0.65), 0 0 16px -4px rgba(191,90,242,0.35), 0 8px 24px rgba(0,0,0,0.6)',
          }}
        >
          {/* Bottom purple energy mist (lightning.js) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background: 'linear-gradient(to top, rgba(191, 90, 242, 0.24) 0%, rgba(191, 90, 242, 0) 60%)',
            }}
          />

          {/* 12 rising mini lightning bolts & sparks (pure SVG + CSS, zero canvas) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full motion-reduce:hidden"
          >
            {BOLTS.map((b, idx) => (
              <span
                key={idx}
                className="isle-bolt-particle absolute bottom-0"
                style={{
                  left: b.left,
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              >
                {b.bolt ? (
                  <svg width="8" height="11" viewBox="0 0 10 14" fill="none">
                    <path
                      d="M6.5 1L2 7.5H5.5L3.5 13L8 6.5H4.5L6.5 1Z"
                      fill="#f3d9ff"
                      stroke="#bf5af2"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <span className="block w-[2.5px] h-[2.5px] rounded-full bg-[#e9b8ff] shadow-[0_0_5px_#bf5af2]" />
                )}
              </span>
            ))}
          </span>

          {/* Left Slot: #0a84ff capped battery stack + 64-point morphing BotAvatar */}
          <span className="relative z-10 flex items-center gap-1.5">
            <span
              className={`flex flex-col items-center font-mono font-bold tabular-nums text-[#0a84ff] leading-[0.9] ${
                isHero ? 'text-[11px]' : 'text-[9.5px]'
              }`}
            >
              <span>6</span>
              <span>4</span>
            </span>
            <BotAvatar shape={shape} palette={palette} mood={mood} size={isHero ? 'md' : 'sm'} />
          </span>

          {/* Center Slot: compact.js Day + tabular-nums Clock */}
          <span
            className={`relative z-10 flex items-baseline gap-1 font-sans tabular-nums tracking-[-0.015em] px-1 ${
              isHero ? 'text-[18px]' : 'text-[13.5px]'
            }`}
          >
            <span className="font-medium text-white/70">{day}</span>
            <span className="font-semibold text-white">{time}</span>
          </span>

          {/* Right Slot: Wi-Fi arcs + #ff9f0a boost volume stack */}
          <span className="relative z-10 flex items-center gap-1.5">
            <svg
              viewBox="0 0 24 20"
              fill="none"
              className={`text-[#ffd60a] ${isHero ? 'w-[17px] h-[14px]' : 'w-[14px] h-[12px]'}`}
              aria-hidden="true"
            >
              <path
                d="M2.5 6.5C7.8 2 16.2 2 21.5 6.5M6 10.5C9.3 7.5 14.7 7.5 18 10.5M9.5 14.2C10.9 12.9 13.1 12.9 14.5 14.2"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <circle cx="12" cy="17.5" r="1.4" fill="currentColor" />
            </svg>
            <span
              className={`flex flex-col items-center font-mono font-bold tabular-nums text-[#ff9f0a] leading-[0.9] ${
                isHero ? 'text-[11px]' : 'text-[9.5px]'
              }`}
            >
              <span>11</span>
              <span>0</span>
            </span>
          </span>

          {/* Optional topic label when docked in header */}
          {!isHero && topicLabel && (
            <span className="relative z-10 hidden sm:inline-block font-mono text-[10.5px] text-zinc-400 pl-1.5">
              {topicLabel}
            </span>
          )}
        </button>

        {/* Clean Apple-dark expanded micro-drawer */}
        {expanded && (
          <div className="absolute top-full mt-2.5 w-72 rounded-2xl border border-white/15 bg-[#1c1c1e]/95 p-3.5 text-xs text-zinc-200 shadow-2xl backdrop-blur-xl z-50">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
              <span className="font-semibold text-white">
                isle-xfce {topicLabel ? `· ${topicLabel}` : ''}
              </span>
              <span className="font-mono text-[10px] text-[#bf5af2]">LIGHTNING</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              Ported directly from <code className="text-zinc-200">isle-xfce</code>: 64-point polar Bot morphing, rising lightning overlay, and live telemetry.
            </p>
          </div>
        )}
      </div>
    );
  }
);

IsleNotch.displayName = 'IsleNotch';
