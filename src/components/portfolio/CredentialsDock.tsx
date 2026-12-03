'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Content } from '@/content/content';

type CredTab = 'skills' | 'certifications' | 'education';

const TAB_ORDER: CredTab[] = ['skills', 'certifications', 'education'];

interface CredentialsDockProps {
  skills: Content['skills'];
  certifications: Content['certifications'];
  education: Content['education'];
  eyebrow?: string;
  heading?: string;
}

const MARQUEE_ITEMS = [
  'Python',
  'PyTorch',
  'RAG',
  'Agentic AI',
  'Rust',
  'GTK4',
  'TypeScript',
  'Next.js',
  'RoBERTa',
  'LangChain',
  'Model Context Protocol',
  'PostgreSQL',
  'Vector DBs',
  'Docker',
  'Tableau',
];

const panelVariants = {
  enter: (dir: 1 | -1) => ({
    opacity: 0,
    y: dir * 16,
  }),
  center: {
    opacity: 1,
    y: 0,
  },
  exit: (dir: 1 | -1) => ({
    opacity: 0,
    y: dir * -12,
  }),
};

export const CredentialsDock: React.FC<CredentialsDockProps> = ({
  skills,
  certifications,
  education,
  eyebrow = '03 · Technical Stack & Credentials',
  heading = 'Skills, Certifications & Education',
}) => {
  const [tabState, setTabState] = useState<{ tab: CredTab; dir: 1 | -1 }>({
    tab: 'skills',
    dir: 1,
  });
  const [panelHeight, setPanelHeight] = useState<number | undefined>(undefined);

  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLElement>(null);
  const panelContentRef = useRef<HTMLDivElement>(null);
  const manualLockRef = useRef<boolean>(false);
  const manualTimerRef = useRef<number>(0);

  const activeTab = tabState.tab;

  const tabs: Array<{ id: CredTab; label: string }> = [
    { id: 'skills', label: 'Skills' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'education', label: 'Education' },
  ];

  // Observe content height so container resizes smoothly between Skills, Certifications, and Education
  useEffect(() => {
    const el = panelContentRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const next = Math.ceil(entry.contentRect.height);
      if (next > 0) {
        setPanelHeight((prev) => (prev === next ? prev : next));
      }
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Live rect-based scroll tracking (never goes stale when sections above resize)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;

    const syncFromScroll = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));

      if (railRef.current) {
        railRef.current.style.transform = `scaleX(${Math.max(0.08, p).toFixed(4)})`;
      }

      if (manualLockRef.current) return;

      // Generous middle zone so Certifications never gets skipped during smooth scroll
      const idx = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
      const nextTab = TAB_ORDER[idx];

      if (counterRef.current) {
        counterRef.current.textContent = `0${idx + 1}`;
      }

      setTabState((prev) => {
        if (prev.tab === nextTab) return prev;
        const prevIdx = TAB_ORDER.indexOf(prev.tab);
        const dir: 1 | -1 = idx >= prevIdx ? 1 : -1;
        return { tab: nextTab, dir };
      });
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncFromScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(syncFromScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleTabClick = (nextTab: CredTab) => {
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    const curIdx = TAB_ORDER.indexOf(activeTab);
    const dir: 1 | -1 = nextIdx >= curIdx ? 1 : -1;

    manualLockRef.current = true;
    window.clearTimeout(manualTimerRef.current);
    manualTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 750);
    setTabState({ tab: nextTab, dir });

    if (counterRef.current) {
      counterRef.current.textContent = `0${nextIdx + 1}`;
    }

    const track = trackRef.current;
    if (track && typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      if (!reduced && scrollable > 20) {
        const targetFracs = [0.06, 0.5, 0.94];
        const targetY = trackTop + targetFracs[nextIdx] * scrollable;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      ref={trackRef}
      className="relative w-full h-[380svh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 min-h-[100svh] motion-reduce:static motion-reduce:min-h-0 flex flex-col justify-center py-24 px-4 sm:px-6 max-w-5xl mx-auto space-y-7">
        {/* Pinned Section Header */}
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f6c77a]">
            {eyebrow}
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
            {heading}
          </h2>
        </div>

        {/* Kinetic Tech Marquee */}
        <div
          aria-hidden="true"
          className="relative overflow-hidden liquid-glass-pill py-2.5"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            maskImage:
              'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          }}
        >
          <div className="marquee-track flex w-max gap-6 px-4 font-mono text-xs text-zinc-200">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f6c77a]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Shared-Layout Animated Pill Tabs + Scroll Progress Rail */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 p-1.5 liquid-glass-pill w-fit">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c77a] ${
                    active ? 'text-white' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="cred-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white/[0.18] border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="liquid-glass-pill hidden sm:inline-flex items-center gap-3 px-4 py-2 font-mono text-xs text-zinc-300"
          >
            <span>
              <b ref={counterRef} className="text-white font-semibold text-sm">
                01
              </b>{' '}
              / 03
            </span>
            <span className="w-20 h-0.5 rounded-full bg-white/20 overflow-hidden block">
              <span
                ref={railRef}
                className="block h-full w-full bg-[#f6c77a] origin-left"
                style={{ transform: 'scaleX(0.08)' }}
              />
            </span>
          </div>
        </div>

        {/* Height-Animated Tab Content Panel */}
        <motion.div
          animate={{ height: panelHeight ?? 'auto' }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="overflow-hidden"
        >
          <div ref={panelContentRef}>
            <AnimatePresence mode="wait" custom={tabState.dir} initial={false}>
              {activeTab === 'skills' && (
                <motion.div
                  key="skills"
                  custom={tabState.dir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {skills.map((group) => (
                    <div
                      key={group.category}
                      className="liquid-glass-dark liquid-glass-sheen rounded-3xl p-5"
                    >
                      <h3 className="font-mono text-xs uppercase tracking-wider text-[#f6c77a] mb-3">
                        {group.category}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/[0.1] border border-white/20 text-zinc-100"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === 'certifications' && (
                <motion.div
                  key="certifications"
                  custom={tabState.dir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass-dark liquid-glass-sheen rounded-3xl p-6"
                >
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-zinc-100">
                    {certifications.map((cert) => (
                      <li
                        key={cert}
                        className="flex items-start gap-3 rounded-2xl border border-white/20 bg-white/[0.08] p-3.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f6c77a] mt-2 shrink-0" />
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {activeTab === 'education' && (
                <motion.div
                  key="education"
                  custom={tabState.dir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass-dark liquid-glass-sheen rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-xl font-semibold text-white">{education.degree}</h3>
                    <p className="text-zinc-300 mt-1">{education.school}</p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-zinc-200 px-3.5 py-1.5 rounded-full border border-white/20 bg-white/[0.08] w-fit">
                    {education.duration}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CredentialsDock;
