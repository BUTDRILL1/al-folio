'use client';

import React, { useEffect, useRef } from 'react';
import {
  WIRE_PATHS,
  WIRE_NODES,
  WIRE_COLORS,
  WIRE_VIEWBOX,
  WireKey,
} from '@/lib/story-paths';
import { WIRE_WINDOWS, getSegmentProgress, easeInOut, pulseAmount } from '@/lib/story-timeline';

interface CircuitWiresProps {
  progress: number;
  reducedMotion?: boolean;
  /** true while the user is actively scrolling: wires shiver a little */
  live?: boolean;
}

type Palette = (typeof WIRE_COLORS)[keyof typeof WIRE_COLORS];

interface CableProps {
  id: WireKey;
  palette: Palette;
  window: readonly [number, number];
  progress: number;
  reduced: boolean;
  live: boolean;
}

/**
 * One physical cable: dark sheath, coloured core, specular line, travelling
 * electrical pulses (masked to the part that has actually grown) and a hot
 * spark at the growing tip. pathLength=1 lets scroll progress map 1:1 to
 * stroke-dashoffset regardless of the path's real length.
 */
const Cable: React.FC<CableProps> = ({ id, palette, window: win, progress, reduced, live }) => {
  const d = WIRE_PATHS[id];
  const p = reduced ? 1 : easeInOut(getSegmentProgress(progress, win[0], win[1]));
  const pathRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const growing = !reduced && p > 0.001 && p < 0.999;

  useEffect(() => {
    const path = pathRef.current;
    const tip = tipRef.current;
    if (!path || !tip) return;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(len * p);
    tip.setAttribute('cx', String(pt.x));
    tip.setAttribute('cy', String(pt.y));
  }, [p]);

  if (p <= 0.001) return null;

  const dash = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p } as const;
  const maskId = `reveal-${id}`;

  return (
    <g className={live || growing ? 'wire-shiver' : 'wire-idle'}>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={WIRE_VIEWBOX.w} height={WIRE_VIEWBOX.h}>
        <path d={d} fill="none" stroke="#fff" strokeWidth={16} {...dash} />
      </mask>
      {/* sheath */}
      <path d={d} fill="none" stroke={palette.sheath} strokeWidth={10} strokeLinejoin="round" {...dash} />
      {/* coloured core with a tight, non-blurry glow */}
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke={palette.core}
        strokeWidth={5.5}
        strokeLinejoin="round"
        {...dash}
        style={{ filter: `drop-shadow(0 0 5px ${palette.glow})` }}
      />
      {/* specular line */}
      <path
        d={d}
        fill="none"
        stroke={palette.hi}
        strokeWidth={1.4}
        strokeLinejoin="round"
        opacity={0.55}
        transform="translate(0 -1.6)"
        {...dash}
      />
      {/* travelling electrical pulses */}
      <g mask={`url(#${maskId})`}>
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke="#ffffff"
          strokeWidth={3}
          strokeLinecap="round"
          className="wire-pulse"
          opacity={0.9}
        />
      </g>
      {/* growing tip spark */}
      <circle
        ref={tipRef}
        r={growing ? 9 : 0}
        fill="#ffffff"
        opacity={growing ? 0.95 : 0}
        style={{ filter: `drop-shadow(0 0 8px ${palette.glow})` }}
      />
    </g>
  );
};

interface NodeProps {
  x: number;
  y: number;
  active: boolean;
  palette: Palette;
}

/** Terminal block where a cable meets the content column. */
const Terminal: React.FC<NodeProps> = ({ x, y, active, palette }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={17} fill="#05080f" stroke={active ? palette.core : '#3a4558'} strokeWidth={3} />
    <circle
      r={7}
      fill={active ? palette.core : '#1d2634'}
      style={active ? { filter: `drop-shadow(0 0 10px ${palette.glow})` } : undefined}
    />
    {active && <circle r={26} fill="none" stroke={palette.core} strokeWidth={1.5} opacity={0.5} className="terminal-ring" />}
  </g>
);

interface SocketProps {
  x: number;
  y: number;
  lit: boolean;
  flash: number;
  color: string;
}

/** Outlet plate with an electrical flash that fires when a circuit connects. */
const Socket: React.FC<SocketProps> = ({ x, y, lit, flash, color }) => (
  <g transform={`translate(${x} ${y})`}>
    {flash > 0 && (
      <>
        <circle r={30 + flash * 110} fill={color} opacity={flash * 0.28} style={{ mixBlendMode: 'screen' }} />
        <circle r={14 + flash * 55} fill="none" stroke="#ffffff" strokeWidth={3} opacity={flash * 0.9} />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={0}
            x2={Math.cos((deg * Math.PI) / 180) * (24 + flash * 60)}
            y2={Math.sin((deg * Math.PI) / 180) * (24 + flash * 60)}
            stroke="#ffffff"
            strokeWidth={2}
            opacity={flash}
            strokeLinecap="round"
          />
        ))}
      </>
    )}
    <rect x={-20} y={-20} width={40} height={40} rx={7} fill="#0a0f19" stroke={lit ? color : '#394456'} strokeWidth={3} />
    <circle cx={-7} cy={0} r={3.2} fill={lit ? color : '#222c3b'} />
    <circle cx={7} cy={0} r={3.2} fill={lit ? color : '#222c3b'} />
  </g>
);

export const CircuitWires: React.FC<CircuitWiresProps> = ({
  progress,
  reducedMotion = false,
  live = false,
}) => {
  const W = WIRE_WINDOWS;
  const on = (v: number) => reducedMotion || progress >= v;

  const flash1 = reducedMotion ? 0 : pulseAmount(progress, W.socketPulse);
  const flash2 = reducedMotion ? 0 : pulseAmount(progress, W.socket2Pulse);
  const flashX = reducedMotion ? 0 : pulseAmount(progress, W.exitPulse);

  return (
    <svg
      viewBox={`0 0 ${WIRE_VIEWBOX.w} ${WIRE_VIEWBOX.h}`}
      preserveAspectRatio="none"
      className="absolute inset-0 z-10 h-full w-full overflow-visible pointer-events-none"
      aria-hidden="true"
      data-live={live ? '1' : '0'}
    >
      {/* Circuit 1: PC -> Experience (red) / Projects (green) -> socket 1 */}
      <Cable id="redA" palette={WIRE_COLORS.red} window={W.redA} progress={progress} reduced={reducedMotion} live={live} />
      <Cable id="greenA" palette={WIRE_COLORS.green} window={W.greenA} progress={progress} reduced={reducedMotion} live={live} />
      <Cable id="redB" palette={WIRE_COLORS.red} window={W.redB} progress={progress} reduced={reducedMotion} live={live} />
      <Cable id="greenB" palette={WIRE_COLORS.green} window={W.greenB} progress={progress} reduced={reducedMotion} live={live} />

      {/* socket 1 -> bulb */}
      <Cable id="amber" palette={WIRE_COLORS.amber} window={W.amber} progress={progress} reduced={reducedMotion} live={live} />

      {/* Circuit 2: left socket -> Certifications (red) / Education (green) */}
      <Cable id="redC" palette={WIRE_COLORS.red} window={W.redC} progress={progress} reduced={reducedMotion} live={live} />
      <Cable id="greenC" palette={WIRE_COLORS.green} window={W.greenC} progress={progress} reduced={reducedMotion} live={live} />

      {/* Final: both converge on the exit socket */}
      <Cable id="redD" palette={WIRE_COLORS.red} window={W.redD} progress={progress} reduced={reducedMotion} live={live} />
      <Cable id="greenD" palette={WIRE_COLORS.green} window={W.greenD} progress={progress} reduced={reducedMotion} live={live} />

      {/* terminals that activate the real DOM sections */}
      <Terminal {...WIRE_NODES.experience} active={on(W.redA[1])} palette={WIRE_COLORS.red} />
      <Terminal {...WIRE_NODES.projects} active={on(W.greenA[1])} palette={WIRE_COLORS.green} />
      <Terminal {...WIRE_NODES.certifications} active={on(W.redC[1])} palette={WIRE_COLORS.red} />
      <Terminal {...WIRE_NODES.education} active={on(W.greenC[1])} palette={WIRE_COLORS.green} />

      {/* sockets */}
      <Socket {...WIRE_NODES.socket1} lit={on(W.socketPulse[0])} flash={flash1} color="#ffc266" />
      <Socket {...WIRE_NODES.socket2} lit={on(W.socket2Pulse[0])} flash={flash2} color="#5ad2ff" />
      <Socket {...WIRE_NODES.exit} lit={on(W.exitPulse[0])} flash={flashX} color="#ffc266" />
    </svg>
  );
};

export default CircuitWires;
