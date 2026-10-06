/**
 * Cable routes, authored in a 1600x900 space that maps 1:1 onto the 16:9 room
 * artwork. They follow the conduits and desk edges that are baked into the
 * room image, so the wires read as physically attached to the workstation.
 */

export const WIRE_VIEWBOX = { w: 1600, h: 900 } as const;

export const WIRE_PATHS = {
  /** PC tower -> under desk -> baseboard conduit -> up left conduit to the Experience terminal. */
  redA: 'M893 533 C870 575 790 590 745 612 C715 626 700 634 680 642 L122 642 Q106 642 106 626 L106 360',
  /** Experience terminal -> up the left conduit -> across the ceiling conduit -> down the right conduit to socket 1. */
  redB: 'M106 360 L106 190 Q106 113 160 113 L845 205 L1236 162 Q1241 162 1241 178 L1241 457',
  /** PC tower -> along the desk edge -> floor -> Projects terminal on the right wall. */
  greenA: 'M901 527 C915 548 950 557 1000 557 L1262 557 Q1280 557 1280 575 L1280 610 C1285 650 1350 668 1440 666',
  /** Projects terminal -> up the right wall -> into socket 1. */
  greenB: 'M1440 666 L1440 500 Q1440 462 1400 460 L1247 458',
  /** Socket 1 -> up the right conduit -> ceiling conduit -> into the hanging bulb. */
  amber: 'M1241 457 L1241 180 Q1241 162 1224 162 L862 207 Q822 212 806 190 L801 150',
  /** Left socket -> floor cable to the Certifications terminal. */
  redC: 'M164 669 C150 725 175 790 240 805 C320 822 400 822 480 815',
  /** Left socket -> floor cable across the rug to the Education terminal. */
  greenC: 'M176 671 C200 740 260 770 330 790 C500 835 700 860 900 850 C1080 842 1200 826 1312 810',
  /** Certifications terminal -> exit socket. */
  redD: 'M480 815 C620 790 800 770 1000 776 C1200 782 1380 770 1496 720',
  /** Education terminal -> exit socket. */
  greenD: 'M1312 810 C1380 800 1450 770 1496 720',
} as const;

export type WireKey = keyof typeof WIRE_PATHS;

export const WIRE_NODES = {
  experience: { x: 106, y: 360 },
  projects: { x: 1440, y: 666 },
  certifications: { x: 480, y: 815 },
  education: { x: 1312, y: 810 },
  socket1: { x: 1241, y: 457 },
  socket2: { x: 170, y: 669 },
  exit: { x: 1496, y: 720 },
  pc: { x: 897, y: 530 },
  bulb: { x: 800, y: 150 },
} as const;

export const WIRE_COLORS = {
  red: { sheath: '#12060a', core: '#ef4444', hi: '#ffb4b4', glow: 'rgba(239,68,68,0.75)' },
  green: { sheath: '#04120b', core: '#22c55e', hi: '#b6f7cd', glow: 'rgba(34,197,94,0.75)' },
  amber: { sheath: '#140c03', core: '#f5a524', hi: '#ffe2a8', glow: 'rgba(255,170,60,0.8)' },
} as const;
