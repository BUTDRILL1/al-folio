'use client';

import React from 'react';
import Image from 'next/image';

interface TechRoomProps {
  stage: number;
}

/** Bump this whenever public/story/room-base.png is replaced (busts next/image + browser caches). */
const ROOM_BASE_VERSION = 2;
const ROOM_BASE_SRC = `/story/room-base.png?v=${ROOM_BASE_VERSION}`;

/**
 * The new 16:9 cinematic workspace. Rendered sharp: no CSS blur, no heavy
 * filters. The baked-in chair, desk, PC, conduits and sockets stay readable.
 */
export const TechRoom: React.FC<TechRoomProps> = ({ stage }) => {
  return (
    <div className="absolute inset-0 select-none pointer-events-none" data-stage={stage}>
      <Image
        src={ROOM_BASE_SRC}
        alt=""
        fill
        preload
        quality={90}
        sizes="(max-width: 900px) 160vw, 100vw"
        draggable={false}
        className="object-fill"
      />
    </div>
  );
};
