"use client";

import { ParallaxMedia, RevealMask } from "@/components/MotionPrimitives";

interface PageHeroProps {
  badge: string;
  title: string;
  subtitle: string;
}

export function PageHero({ badge, title, subtitle }: PageHeroProps) {
  return (
    <section className="relative mx-auto max-w-7xl px-4 pt-6">
      <div className="relative overflow-hidden rounded-3xl border border-[#551323]/60 bg-gradient-to-br from-[#28125d] via-[#1b1537] to-[#1b1537] px-6 py-16 text-center shadow-2xl md:px-12 md:py-24">
        {/* Subtle Parallax Ambient Radial Glows */}
        <ParallaxMedia
          offset={18}
          className="pointer-events-none absolute inset-0"
        >
          <div className="relative h-full w-full">
            <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#551323]/40 blur-3xl" />
            <div className="absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-[#28125d]/80 blur-3xl" />
          </div>
        </ParallaxMedia>

        <div className="relative z-10 mx-auto max-w-3xl">
          <RevealMask>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1b1537]/70 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#e06d88]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e06d88]" />
              {badge}
            </span>
          </RevealMask>

          <RevealMask delay={0.08}>
            <h1 className="mt-6 font-display text-4xl leading-tight tracking-wide uppercase text-white sm:text-5xl md:text-6xl">
              {title}
            </h1>
          </RevealMask>

          <RevealMask delay={0.16}>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
              {subtitle}
            </p>
          </RevealMask>
        </div>
      </div>
    </section>
  );
}
