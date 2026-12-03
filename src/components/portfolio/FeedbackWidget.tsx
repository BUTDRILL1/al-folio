'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';

type WidgetMode = 'hidden' | 'pill' | 'open' | 'submitted';

const INITIAL_DELAY_MS = 20_000;
const BASE_SNOOZE_MS = 30_000;
const SNOOZE_STEP_MS = 15_000;

export const FeedbackWidget: React.FC = () => {
  const pathname = usePathname();
  const [mode, setMode] = useState<WidgetMode>('hidden');
  const [snoozeCount, setSnoozeCount] = useState(0);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number>(0);

  // Initial 20s gentle reveal (runs across / and /resume without resetting on navigation)
  useEffect(() => {
    timerRef.current = window.setTimeout(() => {
      setMode((cur) => (cur === 'hidden' ? 'pill' : cur));
    }, INITIAL_DELAY_MS);

    return () => window.clearTimeout(timerRef.current);
  }, []);

  // Click outside the open card collapses it cleanly into the small bottom-left icon
  useEffect(() => {
    if (mode !== 'open') return;

    const handlePointerDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setMode('pill');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMode('pill');
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mode]);

  const handleAskLater = () => {
    const delay = BASE_SNOOZE_MS + snoozeCount * SNOOZE_STEP_MS;
    setSnoozeCount((c) => c + 1);
    setMode('hidden');
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setMode('open');
    }, delay);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!rating && !name.trim() && !company.trim() && !role.trim() && !email.trim()) {
      setErrorMsg('Pick a star rating or share any detail below.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          role: role.trim(),
          email: email.trim(),
          rating,
          path: pathname || '/',
        }),
      });

      if (!res.ok) {
        setErrorMsg('Could not send right now. Try again in a moment.');
      } else {
        setMode('submitted');
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          setMode('pill');
        }, 3200);
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStars = hoverRating || rating;
  const nextSnoozeSec = (BASE_SNOOZE_MS + snoozeCount * SNOOZE_STEP_MS) / 1000;

  return (
    <div className="fixed bottom-5 left-5 z-50">
      <AnimatePresence mode="wait" initial={false}>
        {mode === 'pill' && (
          <motion.button
            key="feedback-pill"
            type="button"
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={() => setMode('open')}
            aria-label="Rate portfolio or leave optional details"
            className="liquid-glass-pill inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-white cursor-pointer"
          >
            <span className="text-[#f6c77a]" aria-hidden="true">
              ★
            </span>
            <span>Rate / Say Hi</span>
          </motion.button>
        )}

        {mode === 'open' && (
          <motion.div
            key="feedback-card"
            ref={cardRef}
            role="dialog"
            aria-label="Quick portfolio feedback"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="liquid-glass-dark liquid-glass-sheen w-[min(340px,calc(100vw-2.5rem))] rounded-[26px] p-5 text-white"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f6c77a]">
                  Quick Note · Optional
                </p>
                <h3 className="text-base font-semibold text-white mt-0.5">
                  Enjoying the portfolio?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMode('pill')}
                aria-label="Close feedback card"
                className="h-7 w-7 rounded-full border border-white/20 bg-white/[0.08] hover:bg-white/[0.18] flex items-center justify-center text-zinc-200 hover:text-white transition-colors cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* 1-Click 5-Star Rating */}
              <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-2">
                <span className="font-mono text-[11px] text-zinc-300">Rating</span>
                <div
                  className="flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                      className={`text-lg leading-none transition-transform hover:scale-110 cursor-pointer ${
                        star <= activeStars ? 'text-[#f6c77a]' : 'text-white/25'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Compact Fields */}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name"
                  aria-label="Your name (optional)"
                  className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#f6c77a]/70 focus:outline-none"
                />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company"
                  aria-label="Company name (optional)"
                  className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#f6c77a]/70 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Role"
                  aria-label="Your role (optional)"
                  className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#f6c77a]/70 focus:outline-none"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work email"
                  aria-label="Work email (optional)"
                  className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#f6c77a]/70 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-[11px] text-amber-300 font-mono">{errorMsg}</p>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAskLater}
                  title={`Snooze for ${nextSnoozeSec}s`}
                  className="font-mono text-[11px] text-zinc-300 hover:text-white transition-colors cursor-pointer px-2 py-1.5"
                >
                  Ask later ({nextSnoozeSec}s)
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-full bg-white text-slate-950 hover:bg-[#f6c77a] font-semibold text-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending…' : 'Send'}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {mode === 'submitted' && (
          <motion.div
            key="feedback-thanks"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            className="liquid-glass-pill px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-300"
          >
            Thanks for the feedback ✓
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FeedbackWidget;
