'use client';

import React from 'react';
import Image from 'next/image';
import {
  CharacterPose,
  SEATED_STATE,
  SPRITE,
  ROOM_ASPECT,
  getCharacterState,
} from '@/lib/story-timeline';

interface CharacterSpriteProps {
  progress: number;
  /** Stage-fraction x of the right edge of the viewport (where he enters). */
  startCx: number;
  reducedMotion?: boolean;
}

const POSES: CharacterPose[] = ['enter', 'walk-1', 'walk-2', 'sit', 'seated'];

/**
 * Foreground subject. Five transparent SVG poses, only one visible at a time.
 * All poses stay mounted so swapping is instant (no flicker, no blur, no fade).
 * Sprites face right: they are mirrored while walking left. The chair is baked
 * into the room artwork, never into the sprites.
 */
export const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  progress,
  startCx,
  reducedMotion = false,
}) => {
  const s = reducedMotion ? SEATED_STATE : getCharacterState(progress, startCx);

  const hPct = s.scale * 100;
  const wPct = s.scale * (1 / ROOM_ASPECT) * (SPRITE.w / SPRITE.h) * 100;
  const feetUnits =
    s.pose === 'sit' || s.pose === 'seated' ? SPRITE.feetSeated : SPRITE.feetStanding;
  const topPct = (s.feetY - (s.scale * feetUnits) / SPRITE.h) * 100;
  const leftPct = s.cx * 100 - wPct / 2;
  const seated = s.pose === 'seated';

  return (
    <div className="absolute inset-0 z-20 pointer-events-none" aria-hidden="true" data-pose={s.pose}>
      {/* Contact shadow: grounds him on the floor (flat gradient, no blur filter) */}
      <div
        className="absolute rounded-[50%]"
        style={{
          left: `${s.cx * 100 - wPct * 0.38}%`,
          top: `${(s.feetY - 0.012) * 100}%`,
          width: `${wPct * 0.76}%`,
          height: '3.2%',
          background:
            'radial-gradient(closest-side, rgba(0,0,0,0.65), rgba(0,0,0,0.35) 55%, rgba(0,0,0,0))',
          opacity: s.opacity,
        }}
      />
      <div
        className="absolute"
        style={{
          left: `${leftPct}%`,
          top: `${topPct}%`,
          width: `${wPct}%`,
          height: `${hPct}%`,
          opacity: s.opacity,
          transform: s.flip ? 'scaleX(-1)' : undefined,
        }}
      >
        <div className={`relative h-full w-full ${seated ? 'seated-idle' : ''}`}>
          {POSES.map((pose) => (
            <Image
              key={pose}
              src={`/story/character/${pose}.svg?v=2`}
              alt=""
              fill
              unoptimized
              loading="eager"
              draggable={false}
              sizes="30vw"
              className="object-contain"
              style={{
                opacity: pose === s.pose ? 1 : 0,
                // lift the dark hoodie off the dark room; filter is a plain
                // tonal adjustment, never a blur
                filter: 'brightness(1.28) contrast(1.06) saturate(1.1)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CharacterSprite;
