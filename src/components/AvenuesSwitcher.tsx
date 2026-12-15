"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { ArrowRight } from "lucide-react";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const AVENUES = [
  {
    number: "01",
    slug: "Club Service",
    title: "Club Service",
    tagline: "Strengthening the Citadel bond from within.",
    description:
      "Club Service focuses on building a vibrant, welcoming club culture through general meetings, installations, fellowship outings, member onboarding, and internal recognition.",
    image: "/images/homepage-club-service.JPG",
  },
  {
    number: "02",
    slug: "Community Service",
    title: "Community Service",
    tagline: "Creating tangible, sustainable change where it matters most.",
    description:
      "Community Service addresses pressing local needs across education, healthcare, environmental sustainability, and humanitarian relief through hands-on outreach.",
    image: "/images/homepage-community-service.jpg",
  },
  {
    number: "03",
    slug: "Professional Development",
    title: "Professional Development & PR",
    tagline: "Elevating careers, skills, and the Citadel voice.",
    description:
      "Combining career-readiness workshops and entrepreneurship mentorship with strategic storytelling, digital branding, and public relations for RAC Colombo Citadel.",
    image: "/images/homepage-pr.jpg",
  },
  {
    number: "04",
    slug: "International Service",
    title: "International Service",
    tagline: "Connecting RAC Colombo Citadel with the global Rotaract movement.",
    description:
      "Fostering cross-cultural understanding, twin-club partnerships, and joint global initiatives with Rotaract clubs across borders and districts.",
    image: "/images/homepage-international-service.jpg",
  },
  {
    number: "05",
    slug: "Sports & Recreation",
    title: "Sports & Recreational Activities",
    tagline: "Championing teamwork, wellness, and spirited competition.",
    description:
      "Promoting physical wellness, mental resilience, and inter-club camaraderie through tournaments, fitness sessions, and recreational adventures.",
    image: "/images/homepage-sports.JPG",
  },
];

export function AvenuesSwitcher() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;
    const nextIdx = Math.min(
      AVENUES.length - 1,
      Math.max(0, Math.floor(latest * AVENUES.length))
    );
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  function handleSelectAvenue(idx: number) {
    setActiveIndex(idx);
    if (
      typeof window !== "undefined" &&
      window.innerWidth >= 1024 &&
      sectionRef.current
    ) {
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const scrollableDistance =
        sectionRef.current.offsetHeight - window.innerHeight;
      if (scrollableDistance > 0) {
        const targetY =
          sectionTop + ((idx + 0.1) / AVENUES.length) * scrollableDistance;
        window.scrollTo({
          top: targetY,
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
    }
  }

  const activeAvenue = AVENUES[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#1b1537] py-20 lg:h-[220vh] lg:py-0"
    >
      <div className="relative z-10 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-center">
        {/* Full-Bleed Crossfading Avenue Background Layer */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {AVENUES.map((avenue, idx) => {
            const isActive = idx === activeIndex;
            return (
              <motion.div
                key={avenue.number}
                initial={false}
                animate={
                  prefersReduced
                    ? { opacity: isActive ? 1 : 0 }
                    : {
                        opacity: isActive ? 1 : 0,
                        scale: isActive ? 1 : 1.04,
                      }
                }
                transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                className="absolute inset-0"
              >
                <Image
                  src={avenue.image}
                  alt=""
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="h-full w-full object-cover opacity-100"
                />
              </motion.div>
            );
          })}

          {/* Dark Brand Gradient Overlay & Seamless Edge Dissolve */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1b1537] via-[#28125d]/70 to-[#1b1537]" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1b1537] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1b1537] to-transparent" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 40%, rgba(85,19,35,0.25) 0%, transparent 65%)",
            }}
          />
          <div className="absolute -top-32 left-1/4 h-[28rem] w-[28rem] rounded-full bg-[#28125d]/60 blur-[120px]" />
          <div className="absolute right-1/5 -bottom-32 h-[26rem] w-[26rem] rounded-full bg-[#551323]/25 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 lg:pt-24">
          {/* Section Header */}
        <div className="max-w-2xl">
          <div className="mb-3 h-0.5 w-10 bg-[#551323]" />
          <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#ff7a8a]">
            What We Do
          </p>
          <h2 className="mt-3 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
            Avenues of Service
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            [PLACEHOLDER] Scroll or select an avenue to explore how Colombo
            Citadel channels youth leadership into lasting impact.
          </p>
        </div>

        {/* Borderless Two-Column Editorial Layout */}
        <div className="mt-14 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Vertical Hairline Navigation */}
          <nav
            aria-label="Avenues of Service"
            className="border-l border-white/15 lg:col-span-5"
          >
            <ul className="space-y-1">
              {AVENUES.map((avenue, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={avenue.number} className="relative">
                    {isActive && (
                      <motion.span
                        layoutId="avenue-active-indicator"
                        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                        className="absolute top-2 bottom-2 -left-px w-0.5 bg-gradient-to-b from-[#ff7a8a] to-[#551323]"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectAvenue(idx)}
                      aria-current={isActive ? "true" : undefined}
                      className="group flex w-full items-baseline gap-4 py-3.5 pl-6 text-left transition-colors"
                    >
                      <span
                        className={`font-heading text-xs font-bold tracking-wider transition-colors ${
                          isActive
                            ? "text-[#ff7a8a]"
                            : "text-white/30 group-hover:text-white/60"
                        }`}
                      >
                        {avenue.number}
                      </span>
                      <span
                        className={`font-avenue text-lg tracking-wide transition-colors sm:text-xl ${
                          isActive
                            ? "text-white"
                            : "text-white/40 group-hover:text-white/75"
                        }`}
                      >
                        {avenue.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Column: Open-Canvas Active Avenue Detail */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeAvenue.number}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                className="relative"
              >
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#ff7a8a]">
                  Avenue {activeAvenue.number}
                </p>

                <h3 className="mt-3 font-display text-3xl tracking-wide uppercase text-white sm:text-4xl">
                  {activeAvenue.title}
                </h3>

                <p className="mt-3 text-sm font-medium text-[#ff7a8a]">
                  {activeAvenue.tagline}
                </p>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
                  {activeAvenue.description}
                </p>

                <div className="mt-8">
                  <Link
                    href={`/work?avenue=${encodeURIComponent(activeAvenue.slug)}`}
                    className="group inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#ff7a8a] transition-colors hover:text-white"
                  >
                    <span>Explore Avenue</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
