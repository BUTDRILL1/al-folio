'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TechRoom } from './TechRoom';
import { CharacterSprite } from './CharacterSprite';
import { CircuitWires } from './CircuitWires';
import { LightingOverlay } from './LightingOverlay';
import { computeStageGeometry, getStoryStage, StageGeometry } from '@/lib/story-timeline';

export const STORY_PROGRESS_EVENT = 'story:progress';

export interface CinematicStageProps {
  progress?: number;
}

const INITIAL_GEOMETRY: StageGeometry = computeStageGeometry(1280, 720);

export const CinematicStage: React.FC<CinematicStageProps> = ({ progress: propProgress }) => {
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progress, setProgress] = useState(propProgress ?? 0);
  const [geometry, setGeometry] = useState<StageGeometry>(INITIAL_GEOMETRY);
  const [viewportW, setViewportW] = useState(1280);
  const [live, setLive] = useState(false);

  const frameRef = useRef<number | null>(null);
  const pendingRef = useRef<number>(propProgress ?? 0);
  const liveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const measure = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewportW(vw);
    setGeometry(computeStageGeometry(vw, vh));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    measure();

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotion);

    // Seed from whatever the page already published before this chunk loaded.
    const seeded = parseFloat(document.documentElement.dataset.storyProgress ?? '');
    if (!Number.isNaN(seeded)) {
      pendingRef.current = seeded;
      setProgress(seeded);
    }

    // Event-driven: no always-on rAF loop. At most one state update per frame.
    const onProgress = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail !== 'number' || Number.isNaN(detail)) return;
      pendingRef.current = detail;
      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null;
          setProgress((prev) => (Math.abs(prev - pendingRef.current) > 0.002 ? pendingRef.current : prev));
        });
      }
      setLive(true);
      if (liveTimerRef.current) clearTimeout(liveTimerRef.current);
      liveTimerRef.current = setTimeout(() => setLive(false), 220);
    };
    window.addEventListener(STORY_PROGRESS_EVENT, onProgress);
    window.addEventListener('resize', measure);

    return () => {
      mq.removeEventListener('change', onMotion);
      window.removeEventListener(STORY_PROGRESS_EVENT, onProgress);
      window.removeEventListener('resize', measure);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      if (liveTimerRef.current) clearTimeout(liveTimerRef.current);
    };
  }, [measure]);

  if (!mounted) return null;

  const activeStage = getStoryStage(progress);
  // Where the right edge of the viewport sits inside the stage (character entrance).
  const startCx = (viewportW - geometry.left) / geometry.width - 0.045;

  // Subtle depth: slow push-in towards the workstation + tiny vertical drift.
  const depth = reducedMotion ? 0 : Math.min(progress, 4.8) / 4.8;
  const scale = 1 + depth * 0.06;
  const drift = depth * -10;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#05080f]"
      aria-hidden="true"
      data-active-stage={activeStage.stage}
      data-letterboxed={geometry.letterboxed ? '1' : '0'}
    >
      <div
        className="absolute will-change-transform"
        style={{
          left: geometry.left,
          top: geometry.top,
          width: geometry.width,
          height: geometry.height,
          transformOrigin: '56% 58%',
          transform: `translate3d(0, ${drift}px, 0) scale(${scale})`,
          WebkitMaskImage: geometry.letterboxed
            ? 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)'
            : undefined,
          maskImage: geometry.letterboxed
            ? 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)'
            : undefined,
        }}
      >
        <TechRoom stage={activeStage.stage} />
        <CircuitWires progress={progress} reducedMotion={reducedMotion} live={live} />
        <CharacterSprite progress={progress} startCx={startCx} reducedMotion={reducedMotion} />
        <LightingOverlay progress={progress} reducedMotion={reducedMotion} />
      </div>
    </div>
  );
};

export default CinematicStage;
