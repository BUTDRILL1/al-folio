'use client';

import React, { useEffect, useId, useRef } from 'react';

export type BotShape = 'circle' | 'pebble' | 'squircle' | 'capsule' | 'cloud' | 'hexagon' | 'drop' | 'ghost';
export type BotPalette = 'purple' | 'blue' | 'emerald' | 'cyan' | 'amber' | 'rose' | 'teal' | 'violet' | 'cloud';
export type BotMood = 'idle' | 'focused' | 'active' | 'alert' | 'scanning' | 'happy' | 'welcoming';

export interface BotAvatarProps {
  shape?: BotShape;
  palette?: BotPalette;
  mood?: BotMood;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// ── Exact 64-sample polar radial geometry from ~/Desktop/isle-xfce/ui/bot.js ──
const SAMPLES = 64;
const ANGLES = Array.from({ length: SAMPLES }, (_, i) => (i / SAMPLES) * 2 * Math.PI);
const COS = ANGLES.map(Math.cos);
const SIN = ANGLES.map(Math.sin);

function normalizeRadii(radii: number[], peak = 1): Float64Array {
  const most = Math.max(...radii);
  return Float64Array.from(radii, (r) => (r * peak) / (most || 1));
}

function unionOfCircles(circles: Array<{ x: number; y: number; r: number }>): number[] {
  return ANGLES.map((_, i) =>
    Math.max(
      0,
      ...circles.map(({ x, y, r }) => {
        const b = COS[i] * x + SIN[i] * y;
        const disc = b * b - (x * x + y * y - r * r);
        return disc < 0 ? 0 : b + Math.sqrt(disc);
      })
    )
  );
}

function fromPolygon(points: Array<[number, number]>): number[] {
  return ANGLES.map((_, k) => {
    let best = 0;
    for (let i = 0; i < points.length; i++) {
      const [ax, ay] = points[i];
      const [bx, by] = points[(i + 1) % points.length];
      const ex = bx - ax;
      const ey = by - ay;
      const den = COS[k] * ey - SIN[k] * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = (ax * ey - ay * ex) / den;
      const u = (ax * SIN[k] - ay * COS[k]) / den;
      if (t > best && u >= 0 && u <= 1) best = t;
    }
    return best;
  });
}

function hullOfCircles(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number): Array<[number, number]> {
  const base = Math.atan2(y2 - y1, x2 - x1);
  const spread = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / (Math.hypot(x2 - x1, y2 - y1) || 1e-6))));
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 48; i++) {
    const a = base + spread + ((2 * Math.PI - 2 * spread) * i) / 48;
    pts.push([x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1]);
  }
  for (let i = 0; i <= 48; i++) {
    const a = base - spread + (2 * spread * i) / 48;
    pts.push([x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2]);
  }
  return pts;
}

function roundedPolygon(sides: number, radius: number, round: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * 2 * Math.PI;
    const cx = Math.cos(a) * (radius - round);
    const cy = Math.sin(a) * (radius - round);
    const from = a - Math.PI / sides;
    const to = a + Math.PI / sides;
    for (let k = 0; k <= 10; k++) {
      const b = from + ((to - from) * k) / 10;
      pts.push([cx + Math.cos(b) * round, cy + Math.sin(b) * round]);
    }
  }
  return pts;
}

function ghostPoly(): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 32; i++) {
    const a = Math.PI + (Math.PI * i) / 32;
    pts.push([Math.cos(a), -0.08 + Math.sin(a)]);
  }
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    pts.push([1 - 2 * u, 0.74 + 0.17 * Math.abs(Math.sin(3 * Math.PI * u))]);
  }
  return pts;
}

const SHAPE_RADII: Record<BotShape, Float64Array> = {
  circle: new Float64Array(SAMPLES).fill(1),
  pebble: normalizeRadii(ANGLES.map((a) => 1 + 0.075 * Math.cos(2 * a + 0.5) + 0.035 * Math.cos(3 * a + 2.1)), 1.02),
  squircle: normalizeRadii(ANGLES.map((_, i) => (Math.abs(COS[i]) ** 4.2 + Math.abs(SIN[i]) ** 4.2) ** (-1 / 4.2)), 1.1),
  capsule: normalizeRadii(fromPolygon(hullOfCircles(-0.42, 0, 0.62, 0.42, 0, 0.62)), 1.08),
  cloud: normalizeRadii(
    unionOfCircles([
      { x: -0.44, y: 0.2, r: 0.54 },
      { x: 0.46, y: 0.2, r: 0.5 },
      { x: 0.02, y: 0.3, r: 0.6 },
      { x: -0.24, y: -0.3, r: 0.48 },
      { x: 0.3, y: -0.24, r: 0.44 },
    ]),
    1.06
  ),
  hexagon: normalizeRadii(fromPolygon(roundedPolygon(6, 1.04, 0.26)), 1.04),
  drop: normalizeRadii(fromPolygon(hullOfCircles(0, 0.28, 0.66, 0, -0.96, 0.05)), 1.06),
  ghost: normalizeRadii(fromPolygon(ghostPoly()), 1.04),
};

const EYE_FIT: Partial<Record<BotShape, { y: number; scale: number }>> = {
  cloud: { y: 1.5, scale: 0.95 },
  drop: { y: 3.0, scale: 0.88 },
  hexagon: { y: 0, scale: 0.95 },
  ghost: { y: -1.0, scale: 0.96 },
};

const PALETTES: Record<BotPalette, { light: string; base: string; shade: string; eye: string }> = {
  cloud: { light: '#ffffff', base: '#f5f5f8', shade: '#bcc0d0', eye: '#121216' },
  purple: { light: '#e8b4ff', base: '#ab8eff', shade: '#7456c7', eye: '#121216' },
  violet: { light: '#d8b4fe', base: '#8b5cf6', shade: '#5b21b6', eye: '#121216' },
  blue: { light: '#a5ccff', base: '#5eaaff', shade: '#2c6ec7', eye: '#121216' },
  emerald: { light: '#a7f3d0', base: '#63e2ad', shade: '#1f9a69', eye: '#121216' },
  cyan: { light: '#a5f3fc', base: '#38bdf8', shade: '#0284c7', eye: '#121216' },
  amber: { light: '#fde68a', base: '#ffc94a', shade: '#c98810', eye: '#121216' },
  rose: { light: '#fbcfe8', base: '#ff80b8', shade: '#c23f7a', eye: '#121216' },
  teal: { light: '#99f6e4', base: '#2fc6b8', shade: '#0f766e', eye: '#121216' },
};

function radiiToSmoothPath(radii: Float64Array, cx = 18, cy = 18, r = 14.5): string {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < SAMPLES; i++) {
    pts.push([cx + COS[i] * radii[i] * r, cy + SIN[i] * radii[i] * r]);
  }
  let d = '';
  for (let i = 0; i < SAMPLES; i++) {
    const p0 = pts[(i - 1 + SAMPLES) % SAMPLES];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % SAMPLES];
    const p3 = pts[(i + 2) % SAMPLES];
    if (i === 0) d += `M${p1[0].toFixed(2)},${p1[1].toFixed(2)}`;
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return `${d}Z`;
}

export const BotAvatar: React.FC<BotAvatarProps> = ({
  shape = 'circle',
  palette = 'purple',
  mood = 'idle',
  size = 'md',
  className = '',
}) => {
  const rawId = useId().replace(/:/g, '');
  const gradId = `isle-bot-${rawId}`;
  const pathRef = useRef<SVGPathElement>(null);
  const eyeGroupRef = useRef<SVGGElement>(null);
  const radiiRef = useRef<Float64Array>(Float64Array.from(SHAPE_RADII[shape] ?? SHAPE_RADII.circle));
  const goalRef = useRef<Float64Array>(SHAPE_RADII[shape] ?? SHAPE_RADII.circle);
  const gazeRef = useRef<{ x: number; y: number; tx: number; ty: number }>({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    goalRef.current = SHAPE_RADII[shape] ?? SHAPE_RADII.circle;
  }, [shape]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      radiiRef.current = Float64Array.from(goalRef.current);
      if (pathRef.current) {
        pathRef.current.setAttribute('d', radiiToSmoothPath(radiiRef.current));
      }
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      const svg = pathRef.current?.ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      gazeRef.current.tx = Math.max(-1.6, Math.min(1.6, (e.clientX - cx) / 220));
      gazeRef.current.ty = Math.max(-1.2, Math.min(1.2, (e.clientY - cy) / 220));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let last = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const morph = 1 - Math.exp(-dt * 11);
      const cur = radiiRef.current;
      const goal = goalRef.current;
      let dirty = false;
      for (let i = 0; i < SAMPLES; i++) {
        const diff = goal[i] - cur[i];
        if (Math.abs(diff) > 0.0008) {
          cur[i] += diff * morph;
          dirty = true;
        }
      }
      if (dirty && pathRef.current) {
        pathRef.current.setAttribute('d', radiiToSmoothPath(cur));
      }

      // Smooth eye saccade toward pointer
      const g = gazeRef.current;
      g.x += (g.tx - g.x) * Math.min(1, dt * 10);
      g.y += (g.ty - g.y) * Math.min(1, dt * 10);
      if (eyeGroupRef.current) {
        const fit = EYE_FIT[shape] ?? { y: 0, scale: 1 };
        eyeGroupRef.current.setAttribute(
          'transform',
          `translate(${g.x.toFixed(2)}, ${(g.y + fit.y).toFixed(2)}) scale(${fit.scale})`
        );
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [shape]);

  const pal = PALETTES[palette] ?? PALETTES.purple;
  const dim = size === 'sm' ? 24 : size === 'lg' ? 40 : 30;
  const initialD = radiiToSmoothPath(SHAPE_RADII[shape] ?? SHAPE_RADII.circle);

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: dim, height: dim }}
    >
      <svg
        viewBox="0 0 36 36"
        width={dim}
        height={dim}
        className="w-full h-full overflow-visible drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="52%" stopColor={pal.base} />
            <stop offset="100%" stopColor={pal.shade} />
          </radialGradient>
        </defs>

        <path ref={pathRef} d={initialD} fill={`url(#${gradId})`} />

        <g ref={eyeGroupRef} style={{ transformOrigin: '18px 18px' }}>
          {mood === 'happy' || mood === 'welcoming' ? (
            <g fill="none" stroke={pal.eye} strokeWidth="2.1" strokeLinecap="round">
              <path d={mood === 'happy' ? 'M10.5 18.5C11.8 15.5 14.5 15.5 15.8 18' : 'M10.5 17C11.8 19.5 14.5 19.5 15.8 17'} />
              <path d={mood === 'happy' ? 'M20.2 18C21.5 15.5 24.2 15.5 25.5 18.5' : 'M20.2 17C21.5 19.5 24.2 19.5 25.5 17'} />
            </g>
          ) : (
            <g className={mood === 'idle' ? 'animate-isle-blink' : ''}>
              <rect
                x="11.4"
                y={mood === 'alert' ? 13 : mood === 'focused' ? 15 : 14}
                width="3.4"
                height={mood === 'alert' ? 9 : mood === 'focused' ? 5.2 : 7}
                rx="1.7"
                fill={pal.eye}
              />
              <rect
                x="21.2"
                y={mood === 'alert' ? 13 : mood === 'focused' ? 15 : 14}
                width="3.4"
                height={mood === 'alert' ? 9 : mood === 'focused' ? 5.2 : 7}
                rx="1.7"
                fill={pal.eye}
              />
            </g>
          )}
        </g>
      </svg>
    </span>
  );
};

export default BotAvatar;
