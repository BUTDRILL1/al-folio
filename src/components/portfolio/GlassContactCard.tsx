'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Content } from '@/content/content';

interface GlassContactCardProps {
  name: string;
  contact: Content['contact'];
  resumeHref: string;
}

export const GlassContactCard: React.FC<GlassContactCardProps> = ({
  name,
  contact,
  resumeHref,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = (value: string, field: 'email' | 'phone') => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <motion.div
      layout
      className="flex flex-col md:flex-row items-center justify-center gap-6 w-full"
    >
      {/* Left-Opening Liquid Glass Details Panel */}
      <AnimatePresence mode="popLayout" initial={false}>
        {showDetails && (
          <motion.aside
            key="contact-details-panel"
            layout
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            aria-label="Direct contact details"
            className="liquid-glass-dark liquid-glass-sheen w-full max-w-[340px] md:w-[320px] rounded-[28px] p-6 space-y-5 text-white"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f6c77a]">
                Contact Details
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                AVAILABLE
              </span>
            </div>

            <div className="space-y-3">
              {/* Email */}
              <div className="rounded-2xl border border-white/20 bg-white/[0.08] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Email
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(contact.email, 'email')}
                    className="font-mono text-[10px] text-[#f6c77a] hover:underline cursor-pointer"
                  >
                    {copiedField === 'email' ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-sm font-medium text-white hover:text-[#f6c77a] transition-colors break-all"
                >
                  {contact.email}
                </a>
              </div>

              {/* Phone */}
              <div className="rounded-2xl border border-white/20 bg-white/[0.08] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Phone
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(contact.phone, 'phone')}
                    className="font-mono text-[10px] text-[#f6c77a] hover:underline cursor-pointer"
                  >
                    {copiedField === 'phone' ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="text-sm font-medium text-white hover:text-[#f6c77a] transition-colors"
                >
                  {contact.phone}
                </a>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between font-mono text-[11px] text-zinc-300 border-t border-white/15">
              <span>Noida, India</span>
              <span className="text-zinc-400">Remote</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* @Smit-Prajapati/glass-card inspired 3D Liquid Glass Card */}
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="sgc-stage"
      >
        <style>{`
          .sgc-stage {
            width: 100%;
            max-width: 340px;
            height: 390px;
            perspective: 1000px;
          }
          .sgc-card {
            position: relative;
            height: 100%;
            width: 100%;
            border-radius: 38px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(18, 22, 32, 0.56) 52%, rgba(246, 199, 122, 0.16) 100%);
            backdrop-filter: blur(26px) saturate(195%);
            -webkit-backdrop-filter: blur(26px) saturate(195%);
            border: 1px solid rgba(255, 255, 255, 0.34);
            transform-style: preserve-3d;
            transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.55s ease;
            box-shadow:
              inset 0 1.5px 1px rgba(255, 255, 255, 0.62),
              inset 0 -1px 1px rgba(255, 255, 255, 0.16),
              rgba(0, 0, 0, 0.35) 30px 45px 30px -25px,
              rgba(0, 0, 0, 0.45) 0px 25px 40px -10px;
          }
          @media (hover: hover) and (prefers-reduced-motion: no-preference) {
            .sgc-stage:hover .sgc-card {
              transform: rotate3d(1, 1, 0, 18deg);
              box-shadow:
                inset 0 1.5px 1px rgba(255, 255, 255, 0.72),
                rgba(0, 0, 0, 0.42) 30px 55px 32px -26px,
                rgba(0, 0, 0, 0.3) 0px 30px 45px 0px;
            }
            .sgc-stage:hover .sgc-c2 { transform: translate3d(0, 0, 56px); }
            .sgc-stage:hover .sgc-c3 { transform: translate3d(0, 0, 76px); }
            .sgc-stage:hover .sgc-c4 { transform: translate3d(0, 0, 96px); }
            .sgc-stage:hover .sgc-c5 { transform: translate3d(0, 0, 114px); }
          }
          .sgc-glass {
            position: absolute;
            inset: 8px;
            border-radius: 32px;
            border-top-right-radius: 96px;
            background: linear-gradient(0deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.3) 100%);
            transform-style: preserve-3d;
            transform: translate3d(0, 0, 24px);
            border-left: 1px solid rgba(255, 255, 255, 0.48);
            border-bottom: 1px solid rgba(255, 255, 255, 0.36);
            pointer-events: none;
          }
          .sgc-logo {
            position: absolute;
            right: 0;
            top: 0;
            transform-style: preserve-3d;
            pointer-events: none;
          }
          .sgc-circle {
            display: block;
            position: absolute;
            aspect-ratio: 1;
            border-radius: 50%;
            top: 0;
            right: 0;
            background: rgba(255, 255, 255, 0.14);
            border: 1px solid rgba(255, 255, 255, 0.3);
            box-shadow: rgba(0, 0, 0, 0.22) -8px 8px 18px 0px;
            transition: transform 0.55s ease;
          }
          .sgc-c1 { width: 158px; transform: translate3d(0, 0, 20px); top: 8px; right: 8px; }
          .sgc-c2 { width: 126px; transform: translate3d(0, 0, 38px); top: 12px; right: 12px; transition-delay: 0.08s; }
          .sgc-c3 { width: 94px; transform: translate3d(0, 0, 56px); top: 18px; right: 18px; transition-delay: 0.16s; }
          .sgc-c4 { width: 64px; transform: translate3d(0, 0, 74px); top: 24px; right: 24px; transition-delay: 0.24s; }
          .sgc-c5 {
            width: 42px;
            transform: translate3d(0, 0, 90px);
            top: 31px;
            right: 31px;
            transition-delay: 0.32s;
            display: grid;
            place-items: center;
            color: #fff;
            font-family: var(--font-jetbrains-mono), monospace;
            font-size: 12px;
            font-weight: 700;
          }
          .sgc-content {
            position: relative;
            z-index: 2;
            height: 100%;
            padding: 94px 28px 26px 28px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transform: translate3d(0, 0, 30px);
            transform-style: preserve-3d;
          }
          .sgc-bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            transform: translate3d(0, 0, 34px);
          }
          .sgc-icon-btn {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: rgba(255, 255, 255, 0.9);
            color: #0f172a;
            box-shadow: rgba(0, 0, 0, 0.35) 0px 7px 14px -4px;
            transition: transform 0.2s ease, background-color 0.2s ease;
          }
          .sgc-icon-btn:hover {
            transform: translateY(-2px);
            background: #f6c77a;
          }
        `}</style>

        <div className="sgc-card">
          <div className="sgc-glass" aria-hidden="true" />
          <div className="sgc-logo" aria-hidden="true">
            <span className="sgc-circle sgc-c1" />
            <span className="sgc-circle sgc-c2" />
            <span className="sgc-circle sgc-c3" />
            <span className="sgc-circle sgc-c4" />
            <span className="sgc-circle sgc-c5">AL</span>
          </div>

          <div className="sgc-content">
            <div className="space-y-3">
              <span className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-[#f6c77a]">
                Direct Contact
              </span>
              <h3 className="text-2xl font-bold text-white tracking-tight">{name}</h3>
              <p className="text-sm text-zinc-200/90 leading-relaxed">
                Open to Data Science, Production RAG, and Agentic AI engineering roles.
              </p>
            </div>

            <div className="sgc-bottom">
              <div className="flex items-center gap-2">
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="sgc-icon-btn"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </a>
                <a
                  href="https://in.linkedin.com/in/umme-habiba-8bb2ab253"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="sgc-icon-btn"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                <a
                  href={resumeHref}
                  aria-label="Open Resume"
                  className="sgc-icon-btn"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 stroke-current fill-none"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                </a>
              </div>

              <button
                type="button"
                aria-expanded={showDetails}
                onClick={() => setShowDetails((prev) => !prev)}
                className="liquid-glass-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <span>{showDetails ? 'Hide Info' : 'View More'}</span>
                <svg
                  viewBox="0 0 24 24"
                  className={`w-3.5 h-3.5 stroke-current fill-none transition-transform duration-300 ${
                    showDetails ? 'rotate-180' : ''
                  }`}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GlassContactCard;
