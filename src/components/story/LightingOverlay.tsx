'use client';

import React from 'react';
import { ROOM_POINTS, WIRE_WINDOWS, getSegmentProgress, easeInOut } from '@/lib/story-timeline';

interface LightingOverlayProps {
  progress: number;
  reducedMotion?: boolean;
}

const pct = (v: number) => `${v * 100}%`;

/**
 * Atmospheric lighting only: gradients and blend modes, no blur filters.
 * Order of events: dark room -> socket pulse (in CircuitWires) -> bulb ignites
 * with a warm glow + light cone -> room lifts -> final colour grade.
 */
export const LightingOverlay: React.FC<LightingOverlayProps> = ({
  progress,
  reducedMotion = false,
}) => {
  const bulbOn = reducedMotion ? 1 : easeInOut(getSegmentProgress(progress, ...WIRE_WINDOWS.bulb));
  const bulbOff = reducedMotion ? 0 : easeInOut(getSegmentProgress(progress, ...WIRE_WINDOWS.bulbOff));
  const bulb = Math.max(0, bulbOn - bulbOff);
  const finalLight = reducedMotion
    ? 0.6
    : easeInOut(getSegmentProgress(progress, ...WIRE_WINDOWS.finalLight));

  const { bulb: b, monitors } = ROOM_POINTS;

  return (
    <div className="absolute inset-0 z-30 pointer-events-none" aria-hidden="true">
      {/* Before the bulb ignites the room is a little darker; it lifts afterwards. */}
      <div className="absolute inset-0" style={{ background: 'rgba(2,5,12,1)', opacity: 0.4 * (1 - bulb) }} />

      {/* The artwork's bulb already glows: mask it until it is switched on. */}
      <div
        className="absolute rounded-full"
        style={{
          left: pct(b.x - 0.02),
          top: pct(b.y - 0.045),
          width: '4%',
          height: '9%',
          background: 'radial-gradient(closest-side, rgba(3,6,12,0.92), rgba(3,6,12,0.75) 60%, rgba(3,6,12,0))',
          opacity: 1 - bulb,
        }}
      />

      {/* Warm bulb glow */}
      <div
        className="absolute rounded-full"
        style={{
          left: pct(b.x - 0.16),
          top: pct(b.y - 0.28),
          width: '32%',
          height: '56%',
          background:
            'radial-gradient(closest-side, rgba(255,205,120,0.85), rgba(255,160,70,0.38) 38%, rgba(255,140,50,0) 100%)',
          mixBlendMode: 'screen',
          opacity: bulb,
        }}
      />

      {/* Light cone falling on desk, chair and floor */}
      <div
        className="absolute"
        style={{
          left: pct(b.x - 0.24),
          top: pct(b.y + 0.02),
          width: '48%',
          height: '74%',
          background:
            'linear-gradient(to bottom, rgba(255,196,110,0.5), rgba(255,170,80,0.18) 55%, rgba(255,150,60,0) 100%)',
          clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, #000 28%, #000 72%, transparent)',
          maskImage: 'linear-gradient(to right, transparent, #000 28%, #000 72%, transparent)',
          mixBlendMode: 'screen',
          opacity: bulb * 0.85,
        }}
      />

      {/* Monitor glow */}
      <div
        className="absolute screen-flicker"
        style={{
          left: pct(monitors.x - 0.1),
          top: pct(monitors.y - 0.1),
          width: '20%',
          height: '20%',
          background: 'radial-gradient(closest-side, rgba(70,170,255,0.45), rgba(70,170,255,0))',
          mixBlendMode: 'screen',
          opacity: 0.55 + finalLight * 0.35,
        }}
      />

      {/* Final scene colour grade: cool fill from above, warm bounce from below */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(60,150,255,0.16) 0%, rgba(60,150,255,0) 45%, rgba(255,150,60,0.2) 100%)',
          mixBlendMode: 'soft-light',
          opacity: finalLight,
        }}
      />

      {/* Edge vignette keeps the focus on the workstation without hiding the room */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 52% 55%, rgba(0,0,0,0) 58%, rgba(2,4,10,0.5) 100%)',
        }}
      />
    </div>
  );
};

export default LightingOverlay;
