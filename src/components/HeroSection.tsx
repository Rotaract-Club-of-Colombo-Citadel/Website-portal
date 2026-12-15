"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HeroSectionProps {
  districtCode: string;
  riYear: string;
  heroSubtitle: string;
}

export function HeroSection({
  districtCode,
  riYear,
  heroSubtitle,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();
  const [heroReady, setHeroReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (prefersReduced) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      setHeroReady(true);
      return;
    }

    const onPreloaderExit = () => setHeroReady(true);
    window.addEventListener("raccc:preloader-exit", onPreloaderExit);

    // Fallback so hero is always revealed on subsequent client navigations
    const fallback = setTimeout(() => setHeroReady(true), 1250);

    return () => {
      window.removeEventListener("raccc:preloader-exit", onPreloaderExit);
      clearTimeout(fallback);
    };
  }, [prefersReduced]);

  const animateState = heroReady ? "visible" : "hidden";

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-[#1b1537] px-6 py-24 text-center"
    >
      {/* Full-bleed Hero Background Video with gentle scale-down + scroll parallax */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgParallaxY }}
        initial={prefersReduced ? false : { scale: 1.1 }}
        animate={prefersReduced ? undefined : { scale: heroReady ? 1 : 1.1 }}
        transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
        className="pointer-events-none absolute inset-0"
      >
        <video
          ref={videoRef}
          src="/videos/hero-bg.mp4"
          poster="/images/hero-bg.JPG"
          autoPlay={!prefersReduced}
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-100"
        />
      </motion.div>

      {/* Dark Brand Gradient Overlay & Subtle Crimson Glow */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1b1537]/85 via-[#28125d]/70 to-[#1b1537]" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, rgba(85,19,35,0.25) 0%, transparent 65%)",
        }}
      />
      <div className="pointer-events-none absolute -top-32 left-1/4 h-[28rem] w-[28rem] rounded-full bg-[#28125d]/60 blur-[120px]" />
      <div className="pointer-events-none absolute right-1/5 -bottom-32 h-[26rem] w-[26rem] rounded-full bg-[#551323]/25 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Masked District Pill */}
        <div className="overflow-hidden">
          <motion.div
            initial={prefersReduced ? false : { y: "100%", opacity: 0 }}
            animate={
              prefersReduced
                ? undefined
                : animateState === "visible"
                  ? { y: "0%", opacity: 1 }
                  : { y: "100%", opacity: 0 }
            }
            transition={{ duration: 0.7, delay: 0.05, ease: EDITORIAL_EASE }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#28125d]/60 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#e06d88] backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {districtCode} · Sri Lanka · RI Year {riYear}
          </motion.div>
        </div>

        {/* Masked Line-by-Line Phonk Headline */}
        <h1 className="mt-7 font-display text-4xl leading-[1.08] tracking-wide uppercase text-white sm:text-6xl md:text-7xl">
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={prefersReduced ? false : { y: "100%" }}
              animate={
                prefersReduced
                  ? undefined
                  : animateState === "visible"
                    ? { y: "0%" }
                    : { y: "100%" }
              }
              transition={{ duration: 0.8, delay: 0.14, ease: EDITORIAL_EASE }}
            >
              Rotaract Club of
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              className="block bg-gradient-to-r from-white via-[#f3c6d0] to-[#e06d88] bg-clip-text text-transparent"
              initial={prefersReduced ? false : { y: "100%" }}
              animate={
                prefersReduced
                  ? undefined
                  : animateState === "visible"
                    ? { y: "0%" }
                    : { y: "100%" }
              }
              transition={{ duration: 0.85, delay: 0.24, ease: EDITORIAL_EASE }}
            >
              Colombo Citadel
            </motion.span>
          </span>
        </h1>

        {/* Masked Subtitle */}
        <div className="mx-auto mt-6 max-w-2xl overflow-hidden">
          <motion.p
            initial={prefersReduced ? false : { y: "100%", opacity: 0 }}
            animate={
              prefersReduced
                ? undefined
                : animateState === "visible"
                  ? { y: "0%", opacity: 1 }
                  : { y: "100%", opacity: 0 }
            }
            transition={{ duration: 0.75, delay: 0.34, ease: EDITORIAL_EASE }}
            className="text-base leading-relaxed text-white/75 md:text-lg"
          >
            {heroSubtitle}
          </motion.p>
        </div>

        {/* Masked CTA Buttons */}
        <div className="mt-10 overflow-hidden py-2">
          <motion.div
            initial={prefersReduced ? false : { y: "100%", opacity: 0 }}
            animate={
              prefersReduced
                ? undefined
                : animateState === "visible"
                  ? { y: "0%", opacity: 1 }
                  : { y: "100%", opacity: 0 }
            }
            transition={{ duration: 0.75, delay: 0.44, ease: EDITORIAL_EASE }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/join"
              className="inline-flex items-center gap-2 rounded-full bg-[#551323] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(85,19,35,0.55)] transition-all hover:scale-[1.02] hover:bg-[#721a30]"
            >
              Join Us
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/my-pass"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#28125d]/40 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:border-[#e06d88] hover:bg-[#28125d]/80"
            >
              <ShieldCheck className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
              Member Portal
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
