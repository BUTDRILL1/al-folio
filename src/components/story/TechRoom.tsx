'use client';

import React from 'react';
import Image from 'next/image';

interface TechRoomProps {
  stage: number;
}

/**
 * The new 16:9 cinematic workspace. Rendered sharp: no CSS blur, no heavy
 * filters. The baked-in chair, desk, PC, conduits and sockets stay readable.
 */
export const TechRoom: React.FC<TechRoomProps> = ({ stage }) => {
  return (
    <div className="absolute inset-0 select-none pointer-events-none" data-stage={stage}>
      <Image
        src="/story/room-base.png"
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
