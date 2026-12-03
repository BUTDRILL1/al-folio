/* eslint-disable @next/next/no-img-element */
'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { content } from '@/content/content';
import type { TiltStackCard } from '@/components/ui/tilt-stack-scroll';
import { HeroBadgeSection } from '@/components/portfolio/HeroBadgeSection';
import { ScrollToTopButton } from '@/components/portfolio/ScrollToTopButton';

const TiltStackScroll = dynamic(() => import('@/components/ui/tilt-stack-scroll'));
const ProjectsFolderGrid = dynamic(() =>
  import('@/components/portfolio/ProjectsFolderGrid').then((m) => m.ProjectsFolderGrid)
);
const CredentialsDock = dynamic(() =>
  import('@/components/portfolio/CredentialsDock').then((m) => m.CredentialsDock)
);
const GlassContactCard = dynamic(() =>
  import('@/components/portfolio/GlassContactCard').then((m) => m.GlassContactCard)
);

const RECRUITER_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const emptySubscribe = () => () => {};
const getRecruiterSnapshot = () => {
  const r = new URLSearchParams(window.location.search).get('r')?.toLowerCase() ?? null;
  return r && RECRUITER_ID_RE.test(r) ? r : null;
};

let hasPlayedIntro = false;

const EXPERIENCE_MEDIA: Array<{
  image: string;
  logo: string;
  logoLabel: string;
  accent: string;
  tags: string[];
}> = [
  {
    image: '/images/exp/thedecisionlabs.webp',
    logo: '/logos/cempia.png',
    logoLabel: 'CEMPIA',
    accent: '#f6c77a',
    tags: ['RAG & Agentic AI', 'Vector DBs', 'Python / R', 'Multi-Tenant'],
  },
  {
    image: '/images/exp/medtoureasy.webp',
    logo: '/logos/medtoureasy.jpg',
    logoLabel: 'MedTourEasy',
    accent: '#6ee7b7',
    tags: ['Python EDA', 'SQL & R', 'Tableau', 'Data Mining'],
  },
  {
    image: '/images/exp/legitt-sde.webp',
    logo: '/logos/legitt-ai.webp',
    logoLabel: 'Legitt AI',
    accent: '#93c5fd',
    tags: ['React', 'Python Flask', 'SQL', 'REST APIs'],
  },
  {
    image: '/images/exp/legitt-ml.webp',
    logo: '/logos/legitt-ai.webp',
    logoLabel: 'Legitt AI',
    accent: '#fcd34d',
    tags: ['PyTorch', 'BERT', 'CUAD Dataset', 'NLP'],
  },
];

export default function Page() {
  const recruiterParam = useSyncExternalStore(emptySubscribe, getRecruiterSnapshot, () => null);
  const [showIntro, setShowIntro] = useState<boolean>(() => !hasPlayedIntro);

  useEffect(() => {
    if (!showIntro) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedIntro = true;
      const raf = window.requestAnimationFrame(() => setShowIntro(false));
      return () => window.cancelAnimationFrame(raf);
    }

    const timer = window.setTimeout(() => {
      hasPlayedIntro = true;
      setShowIntro(false);
    }, 1250);

    return () => window.clearTimeout(timer);
  }, [showIntro]);

  const resumeHref = recruiterParam
    ? `/resume?r=${encodeURIComponent(recruiterParam)}`
    : '/resume';

  const experienceCards: TiltStackCard[] = content.experience.map((exp, idx) => {
    const meta = EXPERIENCE_MEDIA[idx] ?? EXPERIENCE_MEDIA[0];
    return {
      title: exp.role,
      company: `${exp.company}${exp.location ? ` · ${exp.location}` : ''}`,
      kicker: exp.duration,
      logo: meta.logo,
      logoAlt: `${meta.logoLabel} logo`,
      logoLabel: meta.logoLabel,
      description: exp.description,
      bullets: exp.bullets,
      image: meta.image,
      alt: `${exp.company} editorial artwork`,
      tags: meta.tags,
      price: exp.highlight,
      priceNote: 'Key Impact',
      accent: meta.accent,
    };
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate min-h-screen text-zinc-100 selection:bg-[#f6c77a]/30 selection:text-white overflow-x-clip">
        {/* Fixed Noida Dusk Skyline Backdrop (eager <img> for fast LCP discovery) */}
        <img
          src="/images/balcony-skyline.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-center scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-black/28 via-black/16 to-black/42"
        />

        <div className="relative z-10">

        {/* Floating Apple Liquid Glass Pill Navbar */}
        <header className="fixed top-4 inset-x-0 z-50 px-4 pointer-events-none">
          <nav
            aria-label="Primary"
            className="pointer-events-auto liquid-glass-pill mx-auto w-fit max-w-full px-4 sm:px-6 h-12 flex flex-wrap items-center justify-center gap-3 sm:gap-6 font-mono text-xs sm:text-sm text-zinc-200"
          >
            <a href="#hero" className="hover:text-white transition-colors">
              Home
            </a>
            <a href="#experience" className="hover:text-white transition-colors">
              Experience
            </a>
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#skills" className="hover:text-white transition-colors">
              Skills
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
            <span aria-hidden="true" className="text-white/25 select-none">
              |
            </span>
            <a
              href={resumeHref}
              className="text-[#f6c77a] hover:text-white font-semibold transition-colors whitespace-nowrap"
            >
              View Resume
            </a>
          </nav>
        </header>

        {/* Section 1: Hero / Landing with "Through my lens" intro reveal + @kedhareswer/lanyard-badge */}
        <section
          id="hero"
          className="relative min-h-[100svh] w-full flex flex-col justify-center pt-24 pb-12 lg:py-0"
        >
          <AnimatePresence>
            {showIntro && (
              <motion.div
                key="lens-intro"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-6"
              >
                <div className="text-center space-y-3">
                  <p className="font-mono text-xs uppercase tracking-[0.34em] text-[#f6c77a]">
                    Amil Lal
                  </p>
                  <p className="text-3xl sm:text-5xl font-semibold tracking-tight text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
                    Through my lens.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:pointer-events-none">
            <motion.div
              initial={false}
              animate={
                showIntro
                  ? { opacity: 0, y: 20 }
                  : { opacity: 1, y: 0 }
              }
              transition={{ duration: 0.65, delay: showIntro ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:w-[50%] space-y-6 text-center lg:text-left lg:pointer-events-auto"
            >
              <div className="liquid-glass-pill inline-flex items-center gap-2 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f6c77a]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>Data Scientist · AI Systems</span>
              </div>

              <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)]">
                {content.hero.name}
              </h1>

              <p className="text-lg sm:text-xl font-medium text-zinc-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
                {content.hero.tagline}
              </p>

              <div className="liquid-glass-dark liquid-glass-sheen rounded-3xl p-5 sm:p-6 max-w-xl mx-auto lg:mx-0">
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {content.summary}
                </p>
              </div>

              {/* View Resume MUST be the first focusable element after nav */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <a
                  href={resumeHref}
                  className="px-6 py-3 rounded-full bg-white text-slate-950 hover:bg-[#f6c77a] font-semibold text-sm transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
                >
                  View Resume
                </a>
                <a
                  href={content.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-pill px-6 py-3 text-white font-medium text-sm"
                >
                  GitHub ↗
                </a>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={false}
            animate={
              showIntro
                ? { opacity: 0, y: -160 }
                : { opacity: 1, y: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 170,
              damping: 18,
              delay: showIntro ? 0 : 0.18,
            }}
            className="relative z-20 w-full mt-4 lg:mt-0 lg:absolute lg:inset-0 lg:pointer-events-none"
          >
            <HeroBadgeSection
              name={content.hero.name}
              experience={content.experience}
              education={content.education}
              contact={content.contact}
            />
          </motion.div>
        </section>

        {/* Section 2: Work Experience — @kedhareswer/tilt-stack-scroll */}
        <section id="experience" className="relative scroll-mt-16">
          <TiltStackScroll
            cards={experienceCards}
            eyebrow="01 · Career Trajectory"
            heading="Work Experience"
            height="92svh"
            snap={false}
          />
        </section>

        {/* Section 3: Open-Source Projects — @kedhareswer/glass-folder-cards */}
        <section
          id="projects"
          className="cv-auto relative min-h-[100svh] flex flex-col justify-center py-20 px-4 sm:px-6 max-w-6xl mx-auto scroll-mt-0"
        >
          <div className="mb-5 max-w-2xl space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f6c77a]">
              02 · Open-Source Archive
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
              Open-Source Projects
            </h2>
            <p className="text-xs sm:text-sm text-zinc-200/90">
              Eight repositories spanning agentic AI, systems tooling, NLP, and full-stack engineering.
            </p>
          </div>

          <ProjectsFolderGrid projects={content.allProjectsTimeline} />
        </section>

        {/* Section 4: Skills & Credentials (Scroll-Pinned) */}
        <section id="skills" className="relative scroll-mt-0">
          <CredentialsDock
            eyebrow="03 · Technical Stack & Credentials"
            heading="Skills, Certifications & Education"
            skills={content.skills}
            certifications={content.certifications}
            education={content.education}
          />
        </section>

        {/* Section 5: Contact Dock — @Smit-Prajapati/glass-card */}
        <section
          id="contact"
          className="cv-auto relative py-24 sm:py-32 px-4 sm:px-6 max-w-5xl mx-auto scroll-mt-16"
        >
          <div className="text-center mb-12 space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f6c77a]">
              04 · Contact Dock
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
              Get in Touch
            </h2>
            <p className="text-sm sm:text-base text-zinc-200/90">
              Open to Data Science, Applied AI, and Machine Learning Engineer roles.
            </p>
          </div>

          <GlassContactCard
            name={content.hero.name}
            contact={content.contact}
            resumeHref={resumeHref}
          />
        </section>

        {/* Minimal Liquid Glass Footer */}
        <footer className="pb-20 px-4 sm:px-6 max-w-5xl mx-auto">
          <div className="liquid-glass-pill px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-zinc-300">
            <span>© {new Date().getFullYear()} {content.hero.name}</span>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href={resumeHref} className="hover:text-white transition-colors">
                Resume
              </Link>
            </div>
          </div>
        </footer>

        {/* Bottom-Right Scroll-to-Top Pill */}
        <ScrollToTopButton />
        </div>
      </div>
    </MotionConfig>
  );
}
