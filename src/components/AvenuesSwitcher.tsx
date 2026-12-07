"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Globe,
  HeartHandshake,
  Trophy,
  Users,
} from "lucide-react";

const AVENUES = [
  {
    number: "01",
    slug: "Club Service",
    title: "Club Service",
    icon: Users,
    tagline: "[PLACEHOLDER] Strengthening the Citadel bond from within.",
    description:
      "[PLACEHOLDER] Club Service focuses on building a vibrant, welcoming club culture through general meetings, installations, fellowship outings, member onboarding, and internal recognition.",
    highlights: [
      "[PLACEHOLDER] Monthly General Meetings & Fellowship Nights",
      "[PLACEHOLDER] New Member Orientation & Mentorship",
      "[PLACEHOLDER] Annual Installation Ceremony & Club Celebrations",
    ],
    directorNote: "Led by Director of Club Service",
  },
  {
    number: "02",
    slug: "Community Service",
    title: "Community Service",
    icon: HeartHandshake,
    tagline: "[PLACEHOLDER] Creating tangible, sustainable change where it matters most.",
    description:
      "[PLACEHOLDER] Community Service addresses pressing local needs across education, healthcare, environmental sustainability, and humanitarian relief through hands-on outreach.",
    highlights: [
      "[PLACEHOLDER] School & Literacy Support Drives",
      "[PLACEHOLDER] Environmental & Coastal Cleanups",
      "[PLACEHOLDER] Health, Nutrition & Relief Initiatives",
    ],
    directorNote: "Led by Co-Directors of Community Service",
  },
  {
    number: "03",
    slug: "Professional Development",
    title: "Professional Development & PR",
    icon: Briefcase,
    tagline: "[PLACEHOLDER] Elevating careers, skills, and the Citadel voice.",
    description:
      "[PLACEHOLDER] Combining career-readiness workshops and entrepreneurship mentorship with strategic storytelling, digital branding, and public relations for RAC Citadel.",
    highlights: [
      "[PLACEHOLDER] Career Readiness, CV & Interview Bootcamps",
      "[PLACEHOLDER] Leadership & Public Speaking Sessions",
      "[PLACEHOLDER] Club Editorial, Digital Media & Brand Storytelling",
    ],
    directorNote: "Led by Directors of Professional Development & PR",
  },
  {
    number: "04",
    slug: "International Service",
    title: "International Service",
    icon: Globe,
    tagline: "[PLACEHOLDER] Connecting Colombo Citadel with the global Rotaract movement.",
    description:
      "[PLACEHOLDER] Fostering cross-cultural understanding, twin-club partnerships, and joint global initiatives with Rotaract clubs across borders and districts.",
    highlights: [
      "[PLACEHOLDER] Twin-Club & Letterhead Exchange Programs",
      "[PLACEHOLDER] Cross-Border Cultural & Virtual Dialogues",
      "[PLACEHOLDER] Joint International Awareness Campaigns",
    ],
    directorNote: "Led by Director of International Service",
  },
  {
    number: "05",
    slug: "Sports & Recreation",
    title: "Sports & Recreational Activities",
    icon: Trophy,
    tagline: "[PLACEHOLDER] Championing teamwork, wellness, and spirited competition.",
    description:
      "[PLACEHOLDER] Promoting physical wellness, mental resilience, and inter-club camaraderie through tournaments, fitness sessions, and recreational adventures.",
    highlights: [
      "[PLACEHOLDER] Inter-Club Futsal, Cricket & Badminton Tournaments",
      "[PLACEHOLDER] Weekend Run Club & Wellness Sessions",
      "[PLACEHOLDER] Outdoor Hikes & Team-Building Retreats",
    ],
    directorNote: "Led by Director of Sports & Recreation",
  },
];

export function AvenuesSwitcher() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeAvenue = AVENUES[activeIndex];
  const ActiveIcon = activeAvenue.icon;

  return (
    <section className="relative border-y border-white/10 bg-[#140f2b]/70 py-24">
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#28125d]/50 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="text-center">
          <div className="mx-auto mb-3 h-0.5 w-10 bg-[#551323]" />
          <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
            What We Do
          </p>
          <h2 className="mt-3 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
            Avenues of Service
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/65">
            [PLACEHOLDER] Our club operates across core avenues of service, uniting
            personal growth with meaningful community impact.
          </p>
        </div>

        <div className="mt-14 grid items-start gap-8 lg:grid-cols-12">
          {/* Numbered Selector List */}
          <div className="space-y-2 lg:col-span-5">
            {AVENUES.map((avenue, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={avenue.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all ${
                    isActive
                      ? "border-[#551323] bg-[#28125d]/90 shadow-[0_8px_30px_rgba(85,19,35,0.28)]"
                      : "border-white/5 bg-[#1b1537]/40 hover:border-white/15 hover:bg-[#28125d]/40"
                  }`}
                >
                  <span
                    className={`h-8 w-1 rounded-full transition-colors ${
                      isActive
                        ? "bg-[#e06d88]"
                        : "bg-white/10 group-hover:bg-white/30"
                    }`}
                  />
                  <span
                    className={`font-heading text-sm font-bold ${
                      isActive ? "text-[#e06d88]" : "text-white/40"
                    }`}
                  >
                    {avenue.number}
                  </span>
                  <span
                    className={`font-avenue text-base tracking-wide transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-white/65 group-hover:text-white"
                    }`}
                  >
                    {avenue.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Avenue Detail Card */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#28125d] via-[#1f1347] to-[#1b1537] p-8 shadow-2xl md:p-10">
              <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#551323]/40 blur-3xl" />

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#551323] text-white shadow-lg shadow-[#551323]/40">
                    <ActiveIcon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <span className="font-display text-4xl text-white/10">
                    {activeAvenue.number}
                  </span>
                </div>

                <h3 className="mt-6 font-avenue text-2xl tracking-wide uppercase text-white sm:text-3xl">
                  {activeAvenue.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-[#e06d88]">
                  {activeAvenue.tagline}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
                  {activeAvenue.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6">
                  {activeAvenue.highlights.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-white/80"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#e06d88]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs font-medium text-white/50">
                    {activeAvenue.directorNote}
                  </span>
                  <Link
                    href={`/work?avenue=${encodeURIComponent(activeAvenue.slug)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#551323] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-all hover:bg-[#721a30]"
                  >
                    Explore Avenue
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
