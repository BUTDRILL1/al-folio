'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import GlassFolder, { type ArtPreset } from '@/components/ui/glass-folder-cards';
import type { Project } from '@/content/content';

interface ProjectsFolderGridProps {
  projects: Project[];
}

const FOLDER_ARTS: ArtPreset[] = ['dusk', 'aurora', 'ember', 'glacier', 'verdant'];

function getLayoutMetrics(vw: number): { folderWidth: number; step: number } {
  if (vw < 640) return { folderWidth: 196, step: 148 };
  if (vw < 1024) return { folderWidth: 218, step: 185 };
  return { folderWidth: 236, step: 215 };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function wrapIndex(i: number, len: number) {
  if (len <= 0) return 0;
  return ((i % len) + len) % len;
}

function circularDiff(idx: number, active: number, len: number) {
  let d = idx - active;
  if (d > len / 2) d -= len;
  if (d < -len / 2) d += len;
  return d;
}

export const ProjectsFolderGrid: React.FC<ProjectsFolderGridProps> = ({ projects }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openFolderIndex, setOpenFolderIndex] = useState<number | null>(null);
  const [dragPx, setDragPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [inspectorHeight, setInspectorHeight] = useState<number | undefined>(undefined);
  const [metrics, setMetrics] = useState<{ folderWidth: number; step: number }>({
    folderWidth: 236,
    step: 215,
  });

  const carouselRef = useRef<HTMLDivElement>(null);
  const wheelAccumRef = useRef<number>(0);
  const wheelResetRef = useRef<number>(0);
  const inspectorContentRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    locked: 'none' | 'horizontal' | 'vertical';
    moved: boolean;
  } | null>(null);

  const count = projects.length;
  const selectedProject = projects[activeIndex] ?? projects[0];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const syncMetrics = () => {
      rafId = 0;
      const next = getLayoutMetrics(window.innerWidth);
      setMetrics((prev) =>
        prev.folderWidth === next.folderWidth && prev.step === next.step ? prev : next
      );
    };

    const onResize = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncMetrics);
    };

    rafId = window.requestAnimationFrame(syncMetrics);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const el = inspectorContentRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const next = Math.ceil(entry.contentRect.height);
      if (next > 0) {
        setInspectorHeight((prev) => (prev === next ? prev : next));
      }
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selectIndex = (nextIdx: number) => {
    setActiveIndex(wrapIndex(nextIdx, count));
    setOpenFolderIndex(null);
  };

  // Auto-open centered folder after 300ms dwell (when not actively dragging)
  useEffect(() => {
    if (isDragging) return;
    const timer = window.setTimeout(() => {
      setOpenFolderIndex(activeIndex);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isDragging]);

  // Horizontal two-finger trackpad scroll (and Shift+wheel) for infinite Coverflow scrolling
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || count <= 1) return;

    const onWheel = (e: WheelEvent) => {
      const horiz =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey
            ? e.deltaY
            : 0;
      if (Math.abs(horiz) < 1.5) return;

      e.preventDefault();
      wheelAccumRef.current += horiz;

      const threshold = 68;
      if (Math.abs(wheelAccumRef.current) >= threshold) {
        const steps = Math.trunc(wheelAccumRef.current / threshold);
        wheelAccumRef.current -= steps * threshold;
        setActiveIndex((cur) => wrapIndex(cur + steps, count));
        setOpenFolderIndex(null);
      }

      window.clearTimeout(wheelResetRef.current);
      wheelResetRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 180);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.clearTimeout(wheelResetRef.current);
    };
  }, [count]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    // Allow direct clicks on links or buttons inside open folders without starting a drag
    const target = e.target as HTMLElement;
    if (target.closest('a')) return;

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      locked: 'none',
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (d.locked === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        d.locked = 'vertical';
        return;
      }
      d.locked = 'horizontal';
      d.moved = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }
    }

    if (d.locked !== 'horizontal') return;

    d.lastX = e.clientX;
    // Live-shift active index infinitely as user drags past half a step
    const stepShift = Math.round(-dx / metrics.step);
    if (stepShift !== 0) {
      d.startX -= stepShift * metrics.step;
      setActiveIndex((cur) => wrapIndex(cur + stepShift, count));
      setOpenFolderIndex(null);
      setDragPx(e.clientX - d.startX);
      return;
    }

    setDragPx(dx);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;

    if (d.locked === 'horizontal') {
      const dx = d.lastX - d.startX;
      if (dx < -45) {
        selectIndex(activeIndex + 1);
      } else if (dx > 45) {
        selectIndex(activeIndex - 1);
      }
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    dragRef.current = null;
    setDragPx(0);
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex(activeIndex - 1);
    }
  };

  const stageHeight = Math.round(metrics.folderWidth * 0.96) + 78;

  return (
    <div className="space-y-4">
      {/* 3D Coverflow Carousel of Liquid Glass Project Folders */}
      <div
        ref={carouselRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Open-source project folders"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative w-full select-none touch-pan-y overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-[#f6c77a]/60 rounded-3xl"
        style={{
          height: stageHeight,
          perspective: '1100px',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
      >
        <div className="relative h-full w-full overflow-hidden">
          {projects.map((proj, idx) => {
            const rawDiff = circularDiff(idx, activeIndex, count);
            if (Math.abs(rawDiff) > 2) return null;

            const offset = rawDiff + dragPx / metrics.step;
            const absOff = Math.abs(offset);
            const isCenter = idx === activeIndex;
            const isVisible = absOff <= 2.4;

            const sign = offset < 0 ? -1 : 1;
            const compressedX =
              absOff <= 1
                ? offset * metrics.step
                : sign * (metrics.step + (absOff - 1) * metrics.step * 0.68);
            const rotateY = clamp(-offset * 30, -40, 40);
            const scale = Math.max(0.74, 1 - absOff * 0.14);
            const opacity = isVisible ? Math.max(0.24, 1 - absOff * 0.28) : 0;
            const zIndex = 30 - Math.round(absOff * 5);
            const folderArt = FOLDER_ARTS[idx % FOLDER_ARTS.length];

            return (
              <motion.div
                key={proj.name}
                animate={{
                  x: compressedX,
                  scale,
                  rotateY,
                  opacity,
                }}
                transition={
                  isDragging
                    ? { duration: 0.04, ease: 'linear' }
                    : { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }
                }
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  marginLeft: -metrics.folderWidth / 2,
                  marginTop: -(metrics.folderWidth * 0.96) / 2 + 24,
                  zIndex,
                  transformStyle: 'preserve-3d',
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
              >
                <div className="relative">
                  <GlassFolder
                    label={proj.name}
                    meta={proj.date}
                    tone="dark"
                    art={folderArt}
                    seed={idx + 2}
                    action="none"
                    width={metrics.folderWidth}
                    appear={false}
                    open={openFolderIndex === idx}
                    onOpenChange={(next) => {
                      if (!isCenter) return;
                      setOpenFolderIndex(next ? idx : null);
                    }}
                    files={[
                      {
                        name: 'Open on GitHub ↗',
                        meta: 'Source & README',
                        href: proj.repoUrl,
                        art: folderArt,
                      },
                      {
                        name: proj.tags.slice(0, 3).join(' · '),
                        meta: 'Core Stack',
                      },
                      {
                        name: proj.relation,
                        meta: proj.date,
                      },
                    ]}
                  />

                  {/* Side folders: clicking glides them to center without accidentally opening cover */}
                  {!isCenter && (
                    <button
                      type="button"
                      aria-label={`Select ${proj.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectIndex(idx);
                      }}
                      className="absolute inset-0 z-30 cursor-pointer rounded-3xl bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c77a]"
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Left Arrow · Dots + Counter Pill · Right Arrow */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => selectIndex(activeIndex - 1)}
          aria-label="Previous project"
          className="liquid-glass-pill h-9 w-9 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 stroke-current fill-none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="liquid-glass-pill px-3.5 py-2 flex items-center gap-2">
          {projects.map((proj, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={proj.name}
                type="button"
                onClick={() => selectIndex(idx)}
                aria-label={`Go to ${proj.name}`}
                aria-current={active ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'w-6 bg-[#f6c77a]' : 'w-1.5 bg-white/30 hover:bg-white/60'
                }`}
              />
            );
          })}
          <span className="ml-2 font-mono text-[10px] tabular-nums text-zinc-300">
            0{activeIndex + 1} / 0{count}
          </span>
        </div>

        <button
          type="button"
          onClick={() => selectIndex(activeIndex + 1)}
          aria-label="Next project"
          className="liquid-glass-pill h-9 w-9 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 stroke-current fill-none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* Active Project Liquid Glass Banner (Resizes & Transitions Automatically) */}
      {selectedProject && (
        <motion.div
          animate={{ height: inspectorHeight ?? 'auto' }}
          transition={{ type: 'spring', stiffness: 280, damping: 30 }}
          className="liquid-glass-dark liquid-glass-sheen rounded-3xl overflow-hidden"
        >
          <div ref={inspectorContentRef}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedProject.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#f6c77a]">
                      {selectedProject.date}
                    </span>
                    <span className="text-white/30">·</span>
                    <span className="rounded-full border border-white/20 bg-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] text-zinc-200">
                      {selectedProject.relation}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                    {selectedProject.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-200/90 leading-relaxed">
                    {selectedProject.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] text-zinc-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-pill shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white"
                >
                  View Repository ↗
                </a>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Keyboard-Accessible Quick Index of All 8 Repositories */}
      <details className="group liquid-glass-dark rounded-2xl overflow-hidden">
        <summary className="px-5 py-3.5 cursor-pointer list-none flex items-center justify-between text-sm font-medium text-zinc-200 hover:text-white transition-colors select-none">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-300">
            View all {projects.length} repositories (list view)
          </span>
          <span className="font-mono text-xs text-[#f6c77a] group-open:rotate-45 transition-transform">
            +
          </span>
        </summary>
        <div className="border-t border-white/15 divide-y divide-white/10">
          {projects.map((proj) => (
            <div
              key={proj.name}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-white">{proj.name}</span>
                  <span className="font-mono text-xs text-[#f6c77a]">{proj.date}</span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    ({proj.relation})
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {proj.description}
                </p>
              </div>
              <a
                href={proj.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 font-mono text-xs text-[#f6c77a] hover:underline"
              >
                GitHub ↗
              </a>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};

export default ProjectsFolderGrid;
