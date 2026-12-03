/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import LanyardBadge from '@/components/ui/lanyard-badge';
import type { Content } from '@/content/content';

interface HeroBadgeSectionProps {
  name: string;
  experience: Content['experience'];
  education: Content['education'];
  contact: Content['contact'];
}

export const HeroBadgeSection: React.FC<HeroBadgeSectionProps> = ({
  name,
  experience,
  education,
  contact,
}) => {
  const currentRole = experience[0];
  const pastRoles = experience.slice(1);

  const frontFace = (
    <div className="liquid-glass-dark liquid-glass-sheen h-full w-full p-5 flex flex-col justify-between text-white">
      <div className="pt-3 flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#f6c77a]">
          PROFILE · 2026
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          AVAILABLE
        </span>
      </div>

      {/* Portrait + Identity */}
      <div className="flex flex-col items-center text-center my-auto py-2">
        <div className="relative h-24 w-24 rounded-full p-[2px] bg-gradient-to-br from-white/75 via-white/25 to-[#f6c77a]/65 shadow-[0_12px_30px_rgba(0,0,0,0.45)] mb-3">
          <div className="h-full w-full rounded-full bg-[#101520]/85 overflow-hidden">
            <img
              src="/images/avatar.webp"
              alt={name}
              draggable={false}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <span className="absolute -bottom-1 right-0 rounded-full bg-[#0d111a]/90 border border-white/30 px-2 py-0.5 font-mono text-[9px] tracking-wider text-[#f6c77a]">
            AL
          </span>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-white">{name}</h2>
        <p className="text-xs font-medium text-zinc-200 mt-0.5">
          Data Scientist &amp; AI Engineer
        </p>
        <p className="font-mono text-[10px] text-zinc-400 mt-1">
          Noida, India · Remote
        </p>
      </div>

      {/* Basic Specs */}
      <div className="space-y-2">
        <div className="flex flex-wrap justify-center gap-1.5">
          {['Production RAG', 'Agentic AI', 'Python · Rust'].map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-white/20 bg-white/[0.1] px-2.5 py-1 font-mono text-[10px] text-zinc-100"
            >
              {spec}
            </span>
          ))}
        </div>
        <p className="text-center font-mono text-[9px] tracking-[0.16em] uppercase text-white/45">
          Drag to swing · Click to flip
        </p>
      </div>
    </div>
  );

  const backFace = (
    <div className="liquid-glass-dark liquid-glass-sheen h-full w-full p-5 flex flex-col justify-between text-white">
      <div className="pt-3 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#f6c77a]">
          CURRENT ROLE
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-0.5 shadow-sm">
          <img
            src="/logos/cempia.png"
            alt="CEMPIA"
            className="h-3.5 w-3.5 object-contain"
          />
          <span className="font-mono text-[9px] font-bold tracking-wider text-slate-900">
            CEMPIA
          </span>
        </span>
      </div>

      <div className="space-y-3 my-auto">
        <div className="rounded-2xl border border-white/20 bg-white/[0.08] p-3">
          <div className="text-sm font-semibold text-white">{currentRole?.role}</div>
          <div className="text-[11px] text-[#f6c77a] mt-0.5">
            TheDecisionLabs Consulting
          </div>
          <div className="font-mono text-[10px] text-zinc-300 mt-1">
            {currentRole?.duration} · {currentRole?.highlight}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-400">
            Prior Experience
          </div>
          {pastRoles.map((exp, i) => (
            <div
              key={`${exp.company}-${i}`}
              className="flex items-center justify-between gap-2 text-[11px] border-b border-white/10 pb-1 last:border-b-0"
            >
              <span className="text-zinc-200 truncate">
                {exp.company} · {exp.role.replace('Software Development Engineer', 'SDE')}
              </span>
              <span className="font-mono text-[9px] text-zinc-400 shrink-0">
                {exp.duration.split('–')[0]?.trim()}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/15 bg-black/20 px-3 py-2">
          <div className="font-mono text-[9px] uppercase tracking-wider text-zinc-400">
            Education
          </div>
          <div className="text-[11px] font-medium text-zinc-100 mt-0.5">
            {education.degree} · UPES Dehradun
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[9px] text-zinc-300 pt-1 border-t border-white/10">
        <span className="truncate">{contact.email}</span>
        <span className="text-[#f6c77a] shrink-0">Tap to flip ↺</span>
      </div>
    </div>
  );

  return (
    <div className="relative h-[580px] w-full lg:h-full lg:min-h-[100svh]">
      <LanyardBadge
        front={frontFace}
        back={backFace}
        strapColor="#161c28"
        inkColor="#f6c77a"
        strapText={name}
        strapLabel="AI ENGINEER"
        cardWidth={268}
        height="100%"
        anchorX={0.5}
        desktopAnchorX={0.73}
        passthrough={true}
        flipButton={true}
      />
    </div>
  );
};

export default HeroBadgeSection;
