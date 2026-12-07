import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Compass, MapPin } from "lucide-react";
import {
  getClubQuickStats,
  getSiteSettings,
  listPublicEvents,
} from "@/lib/db";
import { AvenuesSwitcher } from "@/components/AvenuesSwitcher";
import { EventRsvpModal } from "@/components/EventRsvpModal";
import { HeroSection } from "@/components/HeroSection";
import {
  AnimatedCounter,
  ParallaxMedia,
  RevealMask,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

const GALLERY_ITEMS = [
  {
    id: "gal-1",
    tag: "Fellowship",
    title: "[PLACEHOLDER] Citadel Installation",
    caption: "[PLACEHOLDER] Passing the baton for a new RI Year.",
    span: "large" as const,
    gradientClass: "from-[#28125d] via-[#1f1347] to-[#551323]/80",
  },
  {
    id: "gal-2",
    tag: "Community",
    title: "[PLACEHOLDER] Rural Outreach Drive",
    caption: "[PLACEHOLDER] Empowering schools and youth across Sri Lanka.",
    span: "wide" as const,
    gradientClass: "from-[#551323]/80 via-[#28125d] to-[#1b1537]",
  },
  {
    id: "gal-3",
    tag: "Sports",
    title: "[PLACEHOLDER] Inter-Club Tournament",
    caption: "[PLACEHOLDER] Teamwork and #CitadelSpirit on the field.",
    span: "square" as const,
    gradientClass: "from-[#1b1537] via-[#28125d] to-[#3a166e]",
  },
  {
    id: "gal-4",
    tag: "International",
    title: "[PLACEHOLDER] Twin-Club Exchange",
    caption: "[PLACEHOLDER] Cross-border dialogues across RI District 3220.",
    span: "square" as const,
    gradientClass: "from-[#28125d] via-[#551323]/70 to-[#1b1537]",
  },
];

const PROJECT_GRADIENTS = [
  "from-[#28125d] via-[#3a166e] to-[#551323]",
  "from-[#551323] via-[#3a166e] to-[#28125d]",
  "from-[#1b1537] via-[#28125d] to-[#551323]",
  "from-[#28125d] via-[#1b1537] to-[#6d192e]",
];

export default function HomePage() {
  const settings = getSiteSettings();
  const stats = getClubQuickStats();
  const events = listPublicEvents();
  const flagshipProjects = events.filter((e) => e.is_flagship).slice(0, 4);
  const nextMeeting =
    events.find((e) => e.event_type === "GENERAL_MEETING") ?? events[0];

  const impactMetrics = [
    {
      value: `${stats.completedProjects}+`,
      label: "Projects",
      note: "[PLACEHOLDER] Annual initiatives across club avenues",
    },
    {
      value: "[30+]",
      label: "Partnerships",
      note: "[PLACEHOLDER] Collaborations with clubs & NGOs",
    },
    {
      value: `${stats.activeMembers}+`,
      label: "Active Members",
      note: "Registered Citadel Rotaractors in portal",
    },
    {
      value: `${stats.serviceHours.toLocaleString()}+`,
      label: "Service Hours",
      note: "[PLACEHOLDER] Dedicated to community impact",
    },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* 1. Full-Bleed Dark Hero with Preloader-Synchronized Choreography */}
      <HeroSection
        districtCode={settings.district_code}
        riYear={settings.ri_year}
        heroSubtitle={settings.hero_subtitle}
      />

      {/* 2. Theme of the Year Breather */}
      <section className="border-y border-white/10 bg-[#140f2b]/50 py-14">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-5 px-6 text-center">
          <RevealMask>
            <Image
              src="/logos/RI Theme White - White.png"
              alt="Rotary International Theme"
              width={160}
              height={56}
              className="mx-auto h-12 w-auto object-contain opacity-90"
            />
          </RevealMask>
          <div>
            <RevealMask delay={0.05}>
              <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#e06d88]">
                Theme of the Year ({settings.ri_year})
              </p>
            </RevealMask>
            <RevealMask delay={0.12}>
              <p className="mt-2 font-display text-2xl tracking-wider uppercase text-white sm:text-3xl">
                {settings.ri_theme}
              </p>
            </RevealMask>
          </div>
        </div>
      </section>

      {/* 3. Who We Are + 4 Impact Stat Cards */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-3 h-0.5 w-10 bg-[#551323]" />
            <RevealMask>
              <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
                About Us
              </p>
            </RevealMask>
            <RevealMask delay={0.08}>
              <h2 className="mt-3 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
                Who We Are
              </h2>
            </RevealMask>
            <RevealMask delay={0.15}>
              <p className="mt-5 text-sm leading-relaxed text-white/75 md:text-base">
                [PLACEHOLDER] Chartered under the mentorship of the{" "}
                <strong className="text-white">{settings.sponsor_club}</strong>{" "}
                within {settings.district_code}, the Rotaract Club of Colombo
                Citadel is a dynamic, youth-led service organization uniting
                undergraduates and young professionals to engineer lasting
                community impact and lifelong leadership.
              </p>
            </RevealMask>
            <RevealMask delay={0.22}>
              <Link
                href="/about"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#e06d88] transition-colors hover:text-white"
              >
                Read Our Story & Meet the Board
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </RevealMask>
          </div>

          <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {impactMetrics.map((metric) => (
              <StaggerItem
                key={metric.label}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#28125d]/80 to-[#1b1537] p-7 transition-all hover:border-[#551323]"
              >
                <div className="pointer-events-none absolute -right-8 -bottom-8 h-24 w-24 rounded-full bg-[#551323]/30 blur-2xl transition-opacity group-hover:opacity-100" />
                <div className="font-display text-4xl tracking-wide text-[#e06d88] sm:text-5xl">
                  <AnimatedCounter value={metric.value} />
                </div>
                <div className="mt-2 font-heading text-xs font-bold tracking-[0.2em] uppercase text-white">
                  {metric.label}
                </div>
                <p className="mt-1.5 text-xs text-white/55">{metric.note}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. Interactive Avenues of Service Switcher */}
      <AvenuesSwitcher />

      {/* 5. Recent Projects Showcase */}
      <section className="relative py-24">
        <div className="pointer-events-none absolute top-0 left-0 h-80 w-80 rounded-full bg-[#551323]/25 blur-[120px]" />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 h-0.5 w-10 bg-[#551323]" />
              <RevealMask>
                <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
                  Our Work
                </p>
              </RevealMask>
              <RevealMask delay={0.08}>
                <h2 className="mt-2 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
                  Recent Projects
                </h2>
              </RevealMask>
            </div>

            <Link
              href="/work"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#28125d]/60 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#551323] hover:bg-[#551323]"
            >
              View All Projects
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <StaggerGroup className="mt-12 flex snap-x gap-6 overflow-x-auto pb-4 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
            {flagshipProjects.map((project, idx) => (
              <StaggerItem
                key={project.id}
                className="min-w-[270px] snap-start lg:min-w-0"
              >
                <Link
                  href={`/work?avenue=${encodeURIComponent(project.avenue)}`}
                  className="group flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#551323] hover:bg-[#28125d]/80 hover:shadow-[0_16px_40px_rgba(85,19,35,0.28)]"
                >
                  <div>
                    <span className="inline-block rounded-full border border-white/15 bg-[#1b1537]/80 px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#e06d88]">
                      {project.avenue}
                    </span>

                    <div
                      className={`mt-5 flex h-36 w-full items-end justify-between rounded-2xl border border-white/10 bg-gradient-to-br ${
                        PROJECT_GRADIENTS[idx % PROJECT_GRADIENTS.length]
                      } p-4 transition-transform duration-300 group-hover:scale-[1.02]`}
                    >
                      <span className="text-[10px] font-medium tracking-widest uppercase text-white/60">
                        [PLACEHOLDER PHOTO]
                      </span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="text-xs font-bold text-white/40">
                      {String(idx + 1).padStart(2, "0")} /
                    </div>
                    <h3 className="mt-1 font-heading text-base font-bold text-white transition-colors group-hover:text-[#e06d88]">
                      [PLACEHOLDER] {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65">
                      {project.summary}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Upcoming General Meeting Spotlight */}
          {nextMeeting && (
            <RevealMask delay={0.1}>
              <div className="mt-16 overflow-hidden rounded-3xl border border-[#551323]/60 bg-gradient-to-br from-[#28125d]/90 via-[#1f1347] to-[#1b1537] p-8 shadow-2xl sm:p-10">
                <div className="grid items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1b1537]/80 px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-[#e06d88]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      Next Open Assembly · Prospective Guests Welcome
                    </span>
                    <h3 className="mt-4 font-heading text-2xl font-extrabold text-white sm:text-3xl">
                      [PLACEHOLDER] {nextMeeting.title}
                    </h3>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                      {nextMeeting.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-6 text-xs font-medium text-white/80 sm:text-sm">
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                        {new Date(nextMeeting.start_time).toLocaleString("en-GB", {
                          weekday: "short",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                        {nextMeeting.venue}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
                    <EventRsvpModal
                      eventId={nextMeeting.id}
                      eventTitle={nextMeeting.title}
                      buttonLabel="Reserve Your Seat (RSVP)"
                    />
                    <Link
                      href="/events"
                      className="text-xs font-semibold text-white/80 underline decoration-[#551323] underline-offset-4 hover:text-[#e06d88]"
                    >
                      View Full Club Calendar →
                    </Link>
                  </div>
                </div>
              </div>
            </RevealMask>
          )}
        </div>
      </section>

      {/* 6. Photo Gallery Grid */}
      <section className="border-t border-white/10 bg-[#140f2b]/60 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <div className="mx-auto mb-3 h-0.5 w-10 bg-[#551323]" />
            <RevealMask>
              <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
                Gallery
              </p>
            </RevealMask>
            <RevealMask delay={0.08}>
              <h2 className="mt-2 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
                Glimpse of #CitadelSpirit
              </h2>
            </RevealMask>
            <RevealMask delay={0.14}>
              <p className="mt-3 text-sm text-white/65">
                Moments of fellowship, service, and impact.
              </p>
            </RevealMask>
          </div>

          <StaggerGroup className="mt-12 grid gap-4 md:grid-cols-3 md:grid-rows-2">
            {GALLERY_ITEMS.map((item) => {
              const spanClasses =
                item.span === "large"
                  ? "md:col-span-1 md:row-span-2 min-h-[280px] md:min-h-[420px]"
                  : item.span === "wide"
                    ? "md:col-span-2 min-h-[200px]"
                    : "min-h-[200px]";

              return (
                <StaggerItem
                  key={item.id}
                  className={`group relative overflow-hidden rounded-3xl border border-white/10 transition-all hover:border-[#551323] ${spanClasses}`}
                >
                  <ParallaxMedia offset={16} className="h-full w-full">
                    <div
                      className={`flex h-full min-h-full flex-col justify-between bg-gradient-to-br ${item.gradientClass} p-6`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#1b1537]/75 px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#e06d88]">
                          {item.tag}
                        </span>
                        <span className="text-[10px] tracking-widest uppercase text-white/45">
                          [PLACEHOLDER]
                        </span>
                      </div>

                      <div className="mt-12">
                        <h3 className="font-heading text-lg font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-white/75">{item.caption}</p>
                      </div>
                    </div>
                  </ParallaxMedia>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
