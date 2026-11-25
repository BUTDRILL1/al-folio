'use client';

import dynamic from 'next/dynamic';
import { useRef, useEffect, useState, useSyncExternalStore } from 'react';
import { content } from '@/content/content';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  getStoryStage,
  getSectionFlags,
  interpolateProgress,
  ScrollAnchor,
} from '@/lib/story-timeline';
import { STORY_PROGRESS_EVENT } from '@/components/story/CinematicStage';

gsap.registerPlugin(ScrollTrigger);

const CinematicStage = dynamic(() => import('@/components/story/CinematicStage'), {
  ssr: false,
});

const absTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
const RECRUITER_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const emptySubscribe = () => () => {};
const getRecruiterSnapshot = () => {
  const r = new URLSearchParams(window.location.search).get('r')?.toLowerCase() ?? null;
  return r && RECRUITER_ID_RE.test(r) ? r : null;
};

export default function Page() {
  const [showContactBanner, setShowContactBanner] = useState(false);
  const recruiterParam = useSyncExternalStore(emptySubscribe, getRecruiterSnapshot, () => null);
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const certsEduRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = { progress: 0 };
    const lastFlags: Record<string, string> = {};

    const setFlag = (key: string, value: string) => {
      if (lastFlags[key] === value) return;
      lastFlags[key] = value;
      root.dataset[key] = value;
    };

    /** Single writer of all story state: dataset for tests/CSS + an event for the stage. */
    const publish = () => {
      const p = state.progress;
      const stage = getStoryStage(p);
      root.dataset.storyProgress = p.toFixed(3);
      root.dataset.storyStage = String(stage.stage);

      const flags = getSectionFlags(p);
      setFlag('wireExp', flags.experience ? '1' : '0');
      setFlag('wireProj', flags.projects ? '1' : '0');
      setFlag('bulb', flags.skills ? '1' : '0');
      setFlag('wireCerts', flags.certifications ? '1' : '0');
      setFlag('wireEdu', flags.education ? '1' : '0');

      window.dispatchEvent(new CustomEvent<number>(STORY_PROGRESS_EVENT, { detail: p }));

      const debugEl = document.getElementById('debug-story-progress');
      if (debugEl) {
        debugEl.innerText = `STAGE ${stage.stage}: ${stage.name}\n${p.toFixed(2)}`;
      }
    };

    /** Section boundaries -> story progress. Recomputed on every ScrollTrigger refresh. */
    const buildAnchors = (): ScrollAnchor[] => {
      const hero = heroRef.current;
      const row = rowRef.current;
      const skills = skillsRef.current;
      const certsEdu = certsEduRef.current;
      if (!hero || !row || !skills || !certsEdu) return [];
      const half = window.innerHeight / 2;
      const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
      return [
        { y: 0, p: 0 },
        // hero scrolled away: character is seated
        { y: absTop(hero) + hero.offsetHeight - half, p: 1 },
        // experience + projects row: wires leave the PC and reach socket 1
        { y: absTop(row) - half, p: 1 },
        { y: absTop(row) + row.offsetHeight - half, p: 2 },
        // skills: pulse -> bulb -> reveal
        { y: absTop(skills) + skills.offsetHeight - half, p: 3 },
        // certifications + education: second circuit
        { y: absTop(certsEdu) + certsEdu.offsetHeight - half, p: 4 },
        // contact: converge on the exit socket
        { y: maxScroll, p: 5 },
      ];
    };

    let anchors: ScrollAnchor[] = [];

    const ctx = gsap.context(() => {
      // Smooth, cinematic easing of the scroll-driven value (instant for reduced motion).
      const quick = gsap.quickTo(state, 'progress', {
        duration: reduced ? 0 : 0.45,
        ease: 'power3.out',
        onUpdate: publish,
      });
      const target = () => interpolateProgress(window.scrollY, anchors);

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: () => quick(target()),
        onRefresh: () => {
          anchors = buildAnchors();
          state.progress = target();
          publish();
        },
      });
    }, containerRef);

    anchors = buildAnchors();
    state.progress = interpolateProgress(window.scrollY, anchors);
    publish();
    root.dataset.storyReady = '1';

    return () => {
      ctx.revert();
      delete root.dataset.storyReady;
    };
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen">
      {/* 2.5D cinematic room: fixed behind everything */}
      <CinematicStage />

      {/* Development debug HUD */}
      {process.env.NODE_ENV === 'development' && (
        <div
          id="debug-story-progress"
          className="fixed bottom-4 left-4 z-[100] bg-black/85 text-emerald-400 font-mono text-xs p-3 rounded-lg border border-emerald-500/30 shadow-xl whitespace-pre pointer-events-none"
        >
          STAGE 0: INTRO
          0.00
        </div>
      )}

      {/* Content sits ABOVE the fixed stage (stage is z-0) */}
      <div className="content-scrim relative z-10 pb-32 overflow-x-hidden w-full max-w-[100vw]">
        {/* Navigation */}
        <nav className="fixed top-0 w-full px-4 py-3 sm:px-6 sm:py-4 flex flex-wrap justify-end gap-3 sm:gap-6 z-50 bg-black/55 border-b border-white/5">
          <a href="#hero" className="text-xs sm:text-sm font-medium hover:text-emerald-400 focus-visible:text-emerald-400 transition-colors">
            Home
          </a>
          <a href="#experience" className="text-xs sm:text-sm font-medium hover:text-red-400 focus-visible:text-red-400 transition-colors">
            Experience
          </a>
          <a href="#projects" className="text-xs sm:text-sm font-medium hover:text-emerald-400 focus-visible:text-emerald-400 transition-colors">
            Projects
          </a>
          <a href="#skills" className="text-xs sm:text-sm font-medium hover:text-amber-400 focus-visible:text-amber-400 transition-colors">
            Skills
          </a>
          <a href="#contact" className="text-xs sm:text-sm font-medium hover:text-blue-400 focus-visible:text-blue-400 transition-colors">
            Contact
          </a>
        </nav>

        <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-24 sm:pt-28 overflow-x-hidden">
          {/* ===================== 1. HERO (progress 0 -> 1) ===================== */}
          <section id="hero" ref={heroRef} className="min-h-[140vh] relative" aria-labelledby="hero-title">
            <div className="sticky top-[20vh] sm:top-[24vh] max-w-xl hero-card p-5 sm:p-8 rounded-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                SYSTEM ACTIVE · DATA LAB
              </div>
              <h1 id="hero-title" className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 tracking-tight text-white break-words">
                {content.hero.name}
              </h1>
              <p className="text-lg sm:text-xl text-cyan-300 font-medium mb-5">
                {content.hero.tagline}
              </p>
              <p className="text-base sm:text-lg text-gray-200 leading-relaxed mb-8">
                {content.summary}
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href={recruiterParam ? `/resume?r=${encodeURIComponent(recruiterParam)}` : '/resume'}
                  className="px-6 py-3.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 focus-visible:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all"
                >
                  View Resume
                </a>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 border border-gray-500 bg-gray-900/70 text-gray-100 rounded-lg font-medium hover:border-gray-300 hover:text-white transition-colors"
                >
                  Contact Me
                </a>
              </div>
            </div>
          </section>

          {/* ===== 2. EXPERIENCE (red) & PROJECTS (green) (progress 1 -> 2) ===== */}
          {/* On desktop the centre stays open so the PC, chair and wires show through. */}
          <div ref={rowRef} className="flex flex-col lg:flex-row lg:justify-between gap-10 mt-32">
            {/* EXPERIENCE */}
            <section id="experience" className="lg:w-[31%]" aria-labelledby="exp-title">
              <div className="lg:sticky lg:top-24">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]"></span>
                  <h2 id="exp-title" className="text-3xl font-bold text-red-400 tracking-tight">
                    Experience
                  </h2>
                </div>
                <div className="space-y-5 border-l-2 border-red-500/40 pl-5 relative">
                  {content.experience.map((exp, i) => (
                    <div key={i} className="relative story-card p-5 rounded-xl">
                      <div className="absolute w-3.5 h-3.5 bg-red-500 rounded-full -left-[28px] top-6 border-2 border-black shadow-[0_0_8px_#ef4444]"></div>
                      <h3 className="text-lg font-bold text-white mb-1">{exp.role}</h3>
                      <div className="text-red-300 font-medium mb-2">{exp.company}</div>
                      <div className="text-xs text-gray-300 font-mono mb-3">
                        {exp.duration} {exp.location && `· ${exp.location}`}
                      </div>
                      <p className="text-gray-200 text-sm leading-relaxed">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* PROJECTS */}
            <section id="projects" className="lg:w-[31%]" aria-labelledby="proj-title">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></span>
                <h2 id="proj-title" className="text-3xl font-bold text-emerald-400 tracking-tight">
                  Featured Projects
                </h2>
              </div>
              <div className="space-y-5">
                {content.projects.featured.map((proj, i) => (
                  <div
                    key={i}
                    id={`proj-${proj.name}`}
                    className="story-card p-5 sm:p-6 rounded-xl"
                  >
                    <div className="flex justify-between items-start mb-3 gap-3">
                      <h3 className="text-2xl font-bold text-white">{proj.name}</h3>
                      <span className="shrink-0 text-[11px] font-mono px-2.5 py-1 bg-emerald-950/70 border border-emerald-500/30 text-emerald-400 rounded-md">
                        PWR·ACTIVE
                      </span>
                    </div>
                    <p className="text-gray-200 text-sm mb-5 leading-relaxed">{proj.description}</p>
                    {proj.tags && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {proj.tags.map((t) => (
                          <span
                            key={t}
                            className="text-xs font-mono px-2.5 py-1 bg-gray-800/80 border border-gray-700 text-emerald-300 rounded"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    {(proj.repoUrl || proj.demoUrl) && (
                      <div className="flex gap-4 pt-2 border-t border-white/10">
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-gray-200 hover:text-white transition-colors"
                          >
                            GitHub →
                          </a>
                        )}
                        {proj.demoUrl && (
                          <a
                            href={proj.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                          >
                            Live Demo →
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                <details className="group story-card rounded-xl">
                  <summary className="p-5 cursor-pointer font-bold text-gray-100 hover:text-emerald-400 focus-visible:text-emerald-400 outline-none flex justify-between items-center">
                    <span>Explore Additional Projects</span>
                    <span className="text-xs font-mono text-gray-300 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <div className="p-5 pt-0 space-y-4 border-t border-white/10">
                    {content.projects.more.map((proj, i) => (
                      <div key={i} className="p-4 rounded-lg bg-black/40 border border-white/10">
                        <h4 className="text-lg font-bold text-white mb-2">{proj.name}</h4>
                        <p className="text-gray-300 text-sm leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            </section>
          </div>

          {/* ============ 3. SKILLS (pulse -> bulb -> reveal) (progress 2 -> 3) ============ */}
          <section id="skills" ref={skillsRef} className="mt-40" aria-labelledby="skills-title">
            <div className="flex items-center gap-3 mb-10 justify-center text-center">
              <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24]"></span>
              <h2 id="skills-title" className="text-4xl font-bold text-amber-300 tracking-tight">
                Technical Capabilities
              </h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {content.skills.map((group, i) => (
                <div
                  key={group.category}
                  className="skill-reveal story-card p-6 rounded-xl border border-amber-500/20"
                  style={{ ['--i' as string]: i }}
                >
                  <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-3 flex items-center justify-between">
                    <span>{group.category}</span>
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="text-xs font-mono text-gray-100 px-3 py-1.5 bg-gray-800/85 border border-gray-700/80 rounded-md"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ===== 4. CERTIFICATIONS (red) & EDUCATION (green) (progress 3 -> 4) ===== */}
          <div
            ref={certsEduRef}
            className="grid lg:grid-cols-2 gap-10 lg:gap-x-[26vw] mt-40"
          >
            <section id="certifications" aria-labelledby="certs-title" className="story-card p-6 sm:p-7 rounded-xl">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-[0_0_8px_#ef4444]"></span>
                <h2 id="certs-title" className="text-2xl font-bold text-red-300">
                  Certifications
                </h2>
              </div>
              <ul className="space-y-3 text-gray-200 text-sm">
                {content.certifications.map((cert) => (
                  <li key={cert} className="flex items-start gap-3">
                    <span className="text-red-400 font-mono mt-0.5">▹</span>
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="education" aria-labelledby="edu-title" className="story-card p-6 sm:p-7 rounded-xl self-start">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"></span>
                <h2 id="edu-title" className="text-2xl font-bold text-emerald-300">
                  Education
                </h2>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{content.education.degree}</h3>
                <div className="text-emerald-400 font-medium mb-3">{content.education.school}</div>
                <div className="text-xs text-gray-300 font-mono">{content.education.duration}</div>
              </div>
            </section>
          </div>

          {/* ============== 5. CONTACT (converge on exit socket) (progress 4 -> 5) ============== */}
          
          <section id="contact" className="mt-72 lg:mt-[28rem] text-center lg:text-left relative mb-20 w-full" aria-labelledby="contact-title">
            <div className="flex flex-col lg:flex-row justify-between items-center lg:items-start w-full mx-auto max-w-[1300px] px-4 lg:px-12 gap-8">
            
            {/* Ultra-transparent Glassmorphism Card (Left - Let's Connect) */}
            <div className="max-w-md w-full lg:w-[45%] lg:mx-0 liquid-glass-card p-8 sm:p-10 rounded-[2rem] relative z-10 overflow-hidden group
              bg-transparent lg:mt-35 lg:-ml-12
              border border-white/[0.03]
              shadow-[0_4px_24px_rgba(0,0,0,0.2)]"
              style={{
                backdropFilter: 'blur(2px)',
                WebkitBackdropFilter: 'blur(2px)',
              }}
            >
              <div className="border-beam" aria-hidden="true" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 border border-white/10 text-cyan-200 text-xs font-mono mb-5 shadow-inner">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                  CHANNEL OPEN
                </div>
              <h2 id="contact-title" className="text-4xl sm:text-5xl font-bold text-white mb-5">
                Let&apos;s Connect
              </h2>
              <p className="text-gray-200 mb-8 text-base leading-relaxed">
                I&apos;m always open to discussing new opportunities, AI/ML engineering pipelines, production RAG systems, or innovative technology projects.
              </p>
              <button
                onClick={() => setShowContactBanner(true)}
                className="group/btn inline-flex items-center gap-3 px-8 py-4 bg-white/[0.05] hover:bg-white/[0.1] text-white rounded-[1.25rem] font-bold text-base border-t border-l border-white/20 shadow-[0_8px_16px_rgba(0,0,0,0.4)] transition-all mb-6 pointer-events-auto"
                style={{ backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
              >
                Hell Yeah!!
                <svg className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
              <div className="flex justify-center lg:justify-start gap-8 mt-2">
                {process.env.NEXT_PUBLIC_GITHUB_URL && (
                  <a
                    href={process.env.NEXT_PUBLIC_GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-300 hover:text-cyan-400 focus-visible:text-cyan-400 text-sm font-medium transition-colors"
                  >
                    GitHub
                  </a>
                )}
                {process.env.NEXT_PUBLIC_LINKEDIN_URL && (
                  <a
                    href={process.env.NEXT_PUBLIC_LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-300 hover:text-cyan-400 focus-visible:text-cyan-400 text-sm font-medium transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
              </div>
            </div>

            {/* Right Side Banner */}
            {showContactBanner && (
              <div className="max-w-sm w-full sm:w-[45%] liquid-glass-card p-8 sm:p-10 rounded-[2rem] relative z-10 overflow-hidden group
                bg-transparent lg:mt-45 lg:mr-40
                border border-white/[0.03]
                shadow-[0_4px_24px_rgba(0,0,0,0.2)] animate-fade-in-up mt-10"
                style={{
                  backdropFilter: 'blur(2px)',
                  WebkitBackdropFilter: 'blur(2px)',
                }}
              >
                <div className="border-beam" aria-hidden="true" />
                <div className="relative z-10 text-left">
                  <h3 className="text-xl font-bold text-white mb-2">Mail</h3>
                  <div className="flex items-center gap-4 text-gray-200 mb-6 border-b border-white/10 pb-4">
                    <span>amil.lal2003@gmail.com</span>
                    <button onClick={() => navigator.clipboard.writeText('amil.lal2003@gmail.com')} className="ml-auto hover:text-cyan-400 transition-colors" title="Copy">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                    <a href="mailto:amil.lal2003@gmail.com" className="hover:text-cyan-400 transition-colors" title="Mail">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </a>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">Phone No.</h3>
                  <div className="flex items-center gap-4 text-gray-200">
                    <span>+91 99110 01971</span>
                    <button onClick={() => navigator.clipboard.writeText('+919911001971')} className="ml-auto hover:text-cyan-400 transition-colors" title="Copy">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                    <a href="tel:+919911001971" className="hover:text-cyan-400 transition-colors" title="Call">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </a>
                  </div>
                </div>
              </div>
            )}
            </div>
          </section>
        </main>

        <footer className="mt-20 text-center text-gray-400 text-xs">
          <p>
            Basic visit analytics collected respectfully. <a href="/privacy" className="underline hover:text-gray-200">Privacy Policy</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
