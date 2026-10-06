/**
 * Pure, deterministic helpers for the cinematic 2.5D scroll story.
 * No DOM access here so everything is unit-testable.
 *
 * Coordinate system: every room-anchored value is a FRACTION (0..1) of the
 * 16:9 room artwork, so wires, lights and the character stay glued to the
 * baked-in desk / chair / conduits at any viewport size.
 */

export interface StoryStageInfo {
  stage: number;
  name: 'INTRO' | 'DUAL_CIRCUIT' | 'SKILLS_SOCKET' | 'BRANCH_CIRCUIT' | 'CONTACT_LOOP';
  label: string;
}

export const STORY_STAGES: Record<number, StoryStageInfo> = {
  0: { stage: 0, name: 'INTRO', label: 'Character enters and sits at the workstation' },
  1: { stage: 1, name: 'DUAL_CIRCUIT', label: 'Red (Experience) and green (Projects) wires leave the PC' },
  2: { stage: 2, name: 'SKILLS_SOCKET', label: 'Wires reach the socket, bulb ignites, Skills revealed' },
  3: { stage: 3, name: 'BRANCH_CIRCUIT', label: 'Second circuit: Certifications (red) and Education (green)' },
  4: { stage: 4, name: 'CONTACT_LOOP', label: 'Wires converge on the exit socket, final lighting' },
};

export const STORY_MAX_PROGRESS = 5;

/** Maps continuous progress [0, 5] to a discrete stage index [0..4]. */
export function getStoryStage(progress: number): StoryStageInfo {
  const clamped = Math.max(0, Math.min(STORY_MAX_PROGRESS, progress));
  const stageIndex = Math.min(4, Math.floor(clamped));
  return STORY_STAGES[stageIndex] ?? STORY_STAGES[0];
}

/** Linear 0..1 progress inside [start, end], clamped. */
export function getSegmentProgress(progress: number, start: number, end: number): number {
  if (end <= start) return 0;
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

export function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/* -------------------------------------------------------------------------- */
/* Scroll -> story progress                                                    */
/* -------------------------------------------------------------------------- */

export interface ScrollAnchor {
  /** Absolute scrollY at which `progress` should equal `p`. */
  y: number;
  p: number;
}

/**
 * Piecewise-linear interpolation of story progress between scroll anchors.
 * Anchors are sorted defensively and made monotonic so a layout quirk can
 * never make the story run backwards.
 */
export function interpolateProgress(scrollY: number, anchors: ScrollAnchor[]): number {
  if (anchors.length === 0) return 0;
  const sorted = [...anchors].sort((a, b) => a.p - b.p);
  let lastY = -Infinity;
  const mono = sorted.map((a) => {
    lastY = Math.max(lastY + 1, a.y);
    return { y: lastY, p: a.p };
  });
  if (scrollY <= mono[0].y) return mono[0].p;
  const last = mono[mono.length - 1];
  if (scrollY >= last.y) return last.p;
  for (let i = 0; i < mono.length - 1; i++) {
    const a = mono[i];
    const b = mono[i + 1];
    if (scrollY >= a.y && scrollY <= b.y) {
      return lerp(a.p, b.p, (scrollY - a.y) / (b.y - a.y));
    }
  }
  return last.p;
}

/* -------------------------------------------------------------------------- */
/* Stage (room artwork) geometry                                               */
/* -------------------------------------------------------------------------- */

export const ROOM_ASPECT = 16 / 9;

export interface StageGeometry {
  width: number;
  height: number;
  left: number;
  top: number;
  /** true when the artwork is letterboxed (portrait) rather than covering. */
  letterboxed: boolean;
}

/**
 * Landscape / tablet: artwork covers the viewport (CSS "cover").
 * Portrait phones: artwork is scaled so the desk, chair and the right socket
 * stay in frame, and positioned in the upper-middle with soft faded edges.
 */
export function computeStageGeometry(vw: number, vh: number): StageGeometry {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);
  if (safeW / safeH >= 0.9) {
    const width = Math.max(safeW, safeH * ROOM_ASPECT);
    const height = width / ROOM_ASPECT;
    return {
      width,
      height,
      left: (safeW - width) * 0.5,
      top: (safeH - height) * 0.6,
      letterboxed: false,
    };
  }
  const height = safeH * 0.55;
  const width = height * ROOM_ASPECT;
  return {
    width,
    height,
    left: (safeW - width) * 0.63,
    top: safeH * 0.28,
    letterboxed: true,
  };
}

/* -------------------------------------------------------------------------- */
/* Room anchor points (fractions of the 16:9 artwork)                          */
/* -------------------------------------------------------------------------- */

export interface Pt {
  x: number;
  y: number;
}

export const ROOM_POINTS = {
  /** Centre of the baked-in chair. */
  chairX: 0.495,
  /** Floor contact line while seated / walking. */
  seatedFeetY: 0.805,
  walkFeetY: 0.93,
  /** Bulb glass centre and the point where its cord meets the ceiling. */
  bulb: { x: 0.5, y: 0.167 } as Pt,
  /** Right wall outlet at the foot of the right vertical conduit (socket 1). */
  socket1: { x: 0.775, y: 0.508 } as Pt,
  /** Left baseboard outlets (source of the second circuit). */
  socket2: { x: 0.106, y: 0.743 } as Pt,
  /** Exit socket drawn into the lower right wall. */
  exit: { x: 0.935, y: 0.8 } as Pt,
  /** PC tower side ports. */
  pcRed: { x: 0.558, y: 0.592 } as Pt,
  pcGreen: { x: 0.563, y: 0.586 } as Pt,
  monitors: { x: 0.64, y: 0.5 } as Pt,
} as const;

/* -------------------------------------------------------------------------- */
/* Character                                                                   */
/* -------------------------------------------------------------------------- */

export type CharacterPose = 'enter' | 'walk-1' | 'walk-2' | 'sit' | 'seated';

export const SPRITE = {
  w: 240,
  h: 420,
  /** Where the soles sit inside the 240x420 artwork. */
  feetStanding: 344,
  feetSeated: 313,
} as const;

export interface CharacterState {
  pose: CharacterPose;
  /** Sprites face right; flip when moving left. */
  flip: boolean;
  /** Horizontal centre, fraction of stage width. */
  cx: number;
  /** Ground contact line, fraction of stage height. */
  feetY: number;
  /** Sprite height as a fraction of stage height. */
  scale: number;
  opacity: number;
}

const WALK_STEP = 0.04;

/**
 * progress 0..1 covers the hero:
 *  0.00-0.06  enter   (extreme right of the viewport, already visible)
 *  0.06-0.60  walk-1 / walk-2 alternating, moving left
 *  0.60-0.80  sit     (turns to the chair and lowers into it)
 *  0.80-1.00  seated  (back to the viewer, facing the PC)
 * `startCx` is the stage-fraction x of the viewport's right edge area.
 */
export function getCharacterState(progress: number, startCx: number): CharacterState {
  const p = Math.max(0, progress);
  const approachCx = ROOM_POINTS.chairX + 0.16;

  if (p < 0.06) {
    return { pose: 'enter', flip: true, cx: startCx, feetY: ROOM_POINTS.walkFeetY, scale: 0.62, opacity: 1 };
  }
  if (p < 0.4) {
    const t = getSegmentProgress(p, 0.06, 0.4);
    const idx = Math.floor((p - 0.06) / WALK_STEP) % 2;
    return {
      pose: idx === 0 ? 'walk-1' : 'walk-2',
      flip: true,
      cx: lerp(startCx, approachCx, t),
      feetY: lerp(ROOM_POINTS.walkFeetY, 0.9, t),
      scale: lerp(0.62, 0.57, t),
      opacity: 1,
    };
  }
  if (p < 0.55) {
    const t = easeInOut(getSegmentProgress(p, 0.4, 0.55));
    return {
      pose: 'sit',
      flip: false,
      cx: lerp(approachCx, ROOM_POINTS.chairX, t),
      feetY: lerp(0.9, ROOM_POINTS.seatedFeetY, t),
      scale: lerp(0.57, 0.543, t),
      opacity: 1,
    };
  }
  return {
    pose: 'seated',
    flip: false,
    cx: ROOM_POINTS.chairX,
    feetY: ROOM_POINTS.seatedFeetY,
    scale: 0.543,
    opacity: 1,
  };
}

/** Static state used for prefers-reduced-motion. */
export const SEATED_STATE: CharacterState = {
  pose: 'seated',
  flip: false,
  cx: ROOM_POINTS.chairX,
  feetY: ROOM_POINTS.seatedFeetY,
  scale: 0.543,
  opacity: 1,
};

/* -------------------------------------------------------------------------- */
/* Wire / light timing windows ([start, end] in story progress)                */
/* -------------------------------------------------------------------------- */

export const WIRE_WINDOWS = {
  /** PC -> Experience node (red) and PC -> Projects node (green). */
  redA: [0.9, 1.4],
  greenA: [0.9, 1.3],
  /** Nodes -> socket 1. */
  redB: [1.4, 2.0],
  greenB: [1.3, 1.95],
  /** Electrical pulse at socket 1. */
  socketPulse: [1.97, 2.25],
  /** Socket 1 -> bulb cable, then the bulb itself. */
  amber: [1.95, 2.2],
  bulb: [2.05, 2.45],
  bulbOff: [4.1, 4.3],
  /** Second circuit from the left socket. */
  socket2Pulse: [2.98, 3.25],
  redC: [3.05, 3.45],
  greenC: [3.05, 3.55],
  /** Convergence on the exit socket. */
  redD: [3.6, 4.25],
  greenD: [3.6, 4.2],
  exitPulse: [4.2, 4.5],
  finalLight: [4.2, 4.85],
} as const;

/** Thresholds used to activate the real DOM sections. */
export const SECTION_ACTIVATION = {
  experience: WIRE_WINDOWS.redA[1],
  projects: WIRE_WINDOWS.greenA[1],
  skills: WIRE_WINDOWS.bulb[0] + 0.1,
  certifications: WIRE_WINDOWS.redC[1],
  education: WIRE_WINDOWS.greenC[1],
} as const;

export interface SectionFlags {
  experience: boolean;
  projects: boolean;
  skills: boolean;
  certifications: boolean;
  education: boolean;
}

export function getSectionFlags(progress: number): SectionFlags {
  return {
    experience: progress >= SECTION_ACTIVATION.experience,
    projects: progress >= SECTION_ACTIVATION.projects,
    skills: progress >= SECTION_ACTIVATION.skills,
    certifications: progress >= SECTION_ACTIVATION.certifications,
    education: progress >= SECTION_ACTIVATION.education,
  };
}

/** Bell-shaped 0..1..0 pulse inside a window, used for socket flashes. */
export function pulseAmount(progress: number, window: readonly [number, number]): number {
  const t = getSegmentProgress(progress, window[0], window[1]);
  if (t <= 0 || t >= 1) return 0;
  return Math.sin(t * Math.PI);
}
