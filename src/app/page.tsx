'use client';

import dynamic from 'next/dynamic';
import { useRef, useEffect } from 'react';
import { content } from '@/content/content';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ThreeCanvas = dynamic(() => import('@/components/ThreeCanvas'), {
  ssr: false,
});

export default function Page() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const expRef = useRef<HTMLElement>(null);
  const projRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Shared state for the 3D progress
    const state = { p: 0 };
    
    const updateProgress = () => {
      document.documentElement.dataset.scrollProgress = state.p.toString();
      
      // Development debug indicator
      const debugEl = document.getElementById('debug-progress');
      if (debugEl) {
        let name = 'PC';
        if (state.p > 0.5) name = 'EXPLOSION';
        if (state.p > 1.5) name = 'NETWORK';
        if (state.p > 2.5) name = 'FLOW';
        if (state.p > 3.5) name = 'CLUSTERS';
        debugEl.innerText = `${name}\n${state.p.toFixed(2)}`;
      }
    };

    // Hero: PC (0.0) -> Explode (1.0) -> Neural Net (2.0)
    ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top top',
      end: 'bottom center',
      scrub: true,
      onUpdate: (self) => {
        state.p = self.progress * 2.0;
        updateProgress();
      }
    });

    // Two Column (Exp/Proj): Neural Net (2.0) -> Flow (3.0)
    ScrollTrigger.create({
      trigger: expRef.current?.parentElement, // The wrapper of the two columns
      start: 'top center',
      end: 'bottom center',
      scrub: true,
      onUpdate: (self) => {
        state.p = 2.0 + self.progress;
        updateProgress();
      }
    });

    // Skills to Contact: Flow (3.0) -> Clusters (4.0)
    ScrollTrigger.create({
      trigger: skillsRef.current,
      start: 'top center',
      endTrigger: contactRef.current,
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        state.p = 3.0 + self.progress;
        updateProgress();
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen">
      <ThreeCanvas />
      
      {/* Dev Debug Indicator */}
      {process.env.NODE_ENV === 'development' && (
        <div id="debug-progress" className="fixed top-4 left-4 z-[100] bg-black/80 text-green-400 font-mono text-xs p-2 rounded whitespace-pre">
          PC
          0.00
        </div>
      )}
      
      <div className="content-scrim pb-32">
        <nav className="fixed top-0 w-full p-6 flex justify-end gap-6 z-50">
          <a href="#hero" className="hover:text-accent focus-visible:text-accent transition-colors">Home</a>
          <a href="#experience" className="hover:text-accent focus-visible:text-accent transition-colors">Experience</a>
          <a href="#projects" className="hover:text-accent focus-visible:text-accent transition-colors">Projects</a>
          <a href="#skills" className="hover:text-accent focus-visible:text-accent transition-colors">Skills</a>
          <a href="#contact" className="hover:text-accent focus-visible:text-accent transition-colors">Contact</a>
        </nav>

        <main className="max-w-6xl mx-auto px-6 pt-32">
          {/* HERO */}
          <section id="hero" ref={heroRef} className="min-h-[150vh] relative" aria-labelledby="hero-title">
            <div className="sticky top-[30vh] max-w-2xl">
              <h1 id="hero-title" className="text-5xl md:text-7xl font-bold mb-4">{content.hero.name}</h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8">{content.hero.tagline}</p>
              <p className="text-lg text-gray-400 mb-12">{content.summary}</p>
              <div className="flex gap-4">
                <a href="/resume" className="px-6 py-3 bg-accent text-white rounded font-medium hover:bg-blue-600 focus-visible:bg-blue-600 transition-colors">Resume</a>
                <a href="#contact" className="px-6 py-3 border border-gray-600 rounded hover:border-gray-400 focus-visible:border-gray-400 transition-colors">Contact</a>
              </div>
            </div>
          </section>

          {/* TWO COLUMN: Exp & Proj */}
          <div className="flex flex-col md:flex-row gap-12 mt-32">
            {/* EXPERIENCE */}
            <section id="experience" ref={expRef} className="md:w-[40%]" aria-labelledby="exp-title">
              <div className="md:sticky md:top-32">
                <h2 id="exp-title" className="text-3xl font-bold mb-8 text-accent">Experience</h2>
                <div className="space-y-12 border-l-2 border-gray-800 pl-6">
                  {content.experience.map((exp, i) => (
                    <div key={i} className="relative">
                      <div className="absolute w-3 h-3 bg-accent rounded-full -left-[31px] top-2"></div>
                      <h3 className="text-xl font-bold">{exp.role}</h3>
                      <div className="text-accent mb-2">{exp.company}</div>
                      <div className="text-sm text-gray-400 font-mono mb-4">{exp.duration} {exp.location && `| ${exp.location}`}</div>
                      <p className="text-gray-300 leading-relaxed">{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* PROJECTS */}
            <section id="projects" ref={projRef} className="md:w-[60%]" aria-labelledby="proj-title">
              <h2 id="proj-title" className="text-3xl font-bold mb-8 text-accent">Projects</h2>
              <div className="space-y-8">
                {content.projects.featured.map((proj, i) => (
                  <div key={i} id={`proj-${proj.name}`} className="p-6 bg-gray-900/50 border border-gray-800 rounded-lg hover:border-gray-600 transition-colors">
                    <h3 className="text-2xl font-bold mb-4">{proj.name}</h3>
                    <p className="text-gray-300 mb-6 leading-relaxed">{proj.description}</p>
                    {proj.tags && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {proj.tags.map(t => <span key={t} className="text-xs font-mono px-2 py-1 bg-gray-800 rounded text-accent">{t}</span>)}
                      </div>
                    )}
                    {(proj.repoUrl || proj.demoUrl) && (
                      <div className="flex gap-4">
                        {proj.repoUrl && <a href={proj.repoUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">GitHub</a>}
                        {proj.demoUrl && <a href={proj.demoUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-accent hover:text-blue-400 transition-colors">Live Demo</a>}
                      </div>
                    )}
                  </div>
                ))}
                
                <details className="group border border-gray-800 rounded-lg bg-gray-900/30">
                  <summary className="p-6 cursor-pointer font-bold hover:text-accent focus-visible:text-accent outline-none">More Projects</summary>
                  <div className="p-6 pt-0 space-y-6">
                    {content.projects.more.map((proj, i) => (
                      <div key={i}>
                        <h4 className="text-xl font-bold mb-2">{proj.name}</h4>
                        <p className="text-gray-400">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            </section>
          </div>

          {/* SKILLS */}
          <section id="skills" ref={skillsRef} className="mt-32" aria-labelledby="skills-title">
            <h2 id="skills-title" className="text-3xl font-bold mb-12 text-accent">Skills</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {content.skills.map(group => (
                <div key={group.category} className="p-6 bg-gray-900/30 border border-gray-800 rounded-lg">
                  <h3 className="text-xl font-bold mb-4 border-b border-gray-800 pb-2">{group.category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map(item => (
                      <span key={item} className="text-sm font-mono text-gray-300 px-2 py-1 bg-gray-800/50 rounded">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CERTS & EDU */}
          <div className="grid md:grid-cols-2 gap-12 mt-32">
            <section aria-labelledby="certs-title">
              <h2 id="certs-title" className="text-2xl font-bold mb-6 text-accent">Certifications</h2>
              <ul className="space-y-4 list-disc list-inside text-gray-300">
                {content.certifications.map(cert => <li key={cert}>{cert}</li>)}
              </ul>
            </section>

            <section aria-labelledby="edu-title">
              <h2 id="edu-title" className="text-2xl font-bold mb-6 text-accent">Education</h2>
              <div>
                <h3 className="text-xl font-bold">{content.education.degree}</h3>
                <div className="text-accent mb-2">{content.education.school}</div>
                <div className="text-sm text-gray-400 font-mono">{content.education.duration}</div>
              </div>
            </section>
          </div>

          {/* CONTACT */}
          <section id="contact" ref={contactRef} className="mt-32 text-center" aria-labelledby="contact-title">
            <h2 id="contact-title" className="text-4xl font-bold mb-6">Let&apos;s Connect</h2>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              I&apos;m always open to discussing new opportunities, AI/ML projects, or just chatting about technology.
            </p>
            <a href={`mailto:${content.contact.email}`} className="inline-block px-8 py-4 bg-accent text-white rounded font-bold hover:bg-blue-600 focus-visible:bg-blue-600 transition-colors mb-4">
              Get In Touch
            </a>
            <div className="flex justify-center gap-6 mt-4">
              {process.env.NEXT_PUBLIC_GITHUB_URL && (
                <a href={process.env.NEXT_PUBLIC_GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-accent focus-visible:text-accent transition-colors">
                  GitHub
                </a>
              )}
              {process.env.NEXT_PUBLIC_LINKEDIN_URL && (
                <a href={process.env.NEXT_PUBLIC_LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-accent focus-visible:text-accent transition-colors">
                  LinkedIn
                </a>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-32 text-center text-gray-500 text-sm">
          <p>Basic visit analytics collected. <a href="/privacy" className="underline hover:text-gray-300">Privacy Policy</a></p>
        </footer>
      </div>
    </div>
  );
}
