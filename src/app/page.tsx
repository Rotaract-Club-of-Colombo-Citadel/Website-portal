import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, Calendar, Compass, MapPin } from "lucide-react";
import {
  getClubQuickStats,
  getSiteSettings,
  listPublicEvents,
} from "@/lib/db";
import { RECENT_PROJECTS } from "@/data/recent-projects";
import { BOARD_MEMBERS_OF_THE_QUARTER } from "@/data/member-of-the-quarter";
import { GALLERY_ITEMS } from "@/data/gallery";
import { AvenuesSwitcher } from "@/components/AvenuesSwitcher";
import { EventRsvpModal } from "@/components/EventRsvpModal";
import { GalleryBento } from "@/components/GalleryBento";
import { HeroSection } from "@/components/HeroSection";
import {
  AnimatedCounter,
  ParallaxMedia,
  RevealMask,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const stats = getClubQuickStats();
  const events = listPublicEvents();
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
    <div className="overflow-x-clip">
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
      <section className="relative overflow-hidden bg-[#1b1537]">
        {/* Full-bleed Background Image matching Hero settings */}
        <ParallaxMedia
          offset={20}
          className="pointer-events-none absolute inset-0"
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/hero-bg.JPG"
              alt=""
              fill
              sizes="100vw"
              className="h-full w-full object-cover opacity-100"
            />
          </div>
        </ParallaxMedia>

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

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-24">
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
                 Sponsored by the <strong className="text-white">Rotary Club of Colombo North</strong> within RI District 3220, Sri Lanka and Maldives, the Rotaract Club of Colombo Citadel was established under the leadership of <strong className="text-white">Charter President PHF. Rtr. Uleena Udabage</strong> and <strong className="text-white">Charter Secretary PHF. Rtr. Venuja Wickramasena</strong>. Built on a strong foundation of former Interactors and emerging youth leaders, we nurture young Rotaractors through purposeful service, innovation, and lifelong fellowship.
                
                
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

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {RECENT_PROJECTS.map((project) => (
              <StaggerItem key={project.id}>
                <Link
                  href={`/work?avenue=${encodeURIComponent(project.avenue)}`}
                  className="group flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#551323] hover:bg-[#28125d]/80 hover:shadow-[0_16px_40px_rgba(85,19,35,0.28)]"
                >
                  <div>
                    <span className="inline-block rounded-full border border-white/15 bg-[#1b1537]/80 px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#e06d88]">
                      {project.avenue}
                    </span>

                    <div className="mt-5 aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/10 bg-[#140f2b]/60">
                      <Image
                        src={project.image}
                        alt={project.title}
                        width={1080}
                        height={1350}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#e06d88]/90">
                      {project.date}
                    </div>
                    <h3 className="mt-1.5 font-heading text-lg font-bold uppercase text-white transition-colors group-hover:text-[#e06d88]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">
                      {project.description}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 6. Board Member of the Quarter */}
      <section className="relative border-t border-white/10 bg-[#1b1537] py-24">
        <div className="pointer-events-none absolute top-1/2 right-0 h-80 w-80 -translate-y-1/2 rounded-full bg-[#28125d]/50 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <div className="text-center">
            <div className="mx-auto mb-3 h-0.5 w-10 bg-[#551323]" />
            <RevealMask>
              <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
                Recognition
              </p>
            </RevealMask>
            <RevealMask delay={0.08}>
              <h2 className="mt-2 font-display text-4xl tracking-wide uppercase text-white sm:text-5xl">
                Board Member of the Quarter
              </h2>
            </RevealMask>
            <RevealMask delay={0.14}>
              <p className="mt-3 text-sm text-white/65">
                Celebrating outstanding dedication and leadership across each
                quarter of RI Year {settings.ri_year}.
              </p>
            </RevealMask>
          </div>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOARD_MEMBERS_OF_THE_QUARTER.map((honoree) => (
              <StaggerItem key={honoree.id}>
                <article
                  className={`group flex h-full flex-col justify-between rounded-3xl border p-5 transition-all duration-300 ${
                    honoree.isPlaceholder
                      ? "border-white/10 bg-[#140f2b]/50"
                      : "border-white/15 bg-gradient-to-b from-[#28125d]/70 to-[#1b1537] shadow-xl hover:-translate-y-1.5 hover:border-[#551323] hover:shadow-[0_16px_40px_rgba(85,19,35,0.3)]"
                  }`}
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase ${
                        honoree.isPlaceholder
                          ? "border border-white/10 bg-[#1b1537]/80 text-white/50"
                          : "bg-[#551323] text-white"
                      }`}
                    >
                      {honoree.quarter}
                    </span>

                    {honoree.isPlaceholder ? (
                      <div className="mt-4 flex aspect-[4/5] w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#1b1537]/60 p-6 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#28125d]/50 text-white/35">
                          <Award className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="mt-3 text-[10px] font-semibold tracking-[0.22em] uppercase text-white/40">
                          [PLACEHOLDER]
                        </span>
                      </div>
                    ) : (
                      <div className="mt-4 aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/10 bg-[#140f2b]/60">
                        <Image
                          src={honoree.image}
                          alt={`${honoree.name} — ${honoree.quarter}`}
                          width={1080}
                          height={1350}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-5">
                    <h3
                      className={`font-heading text-sm font-bold uppercase ${
                        honoree.isPlaceholder
                          ? "text-white/45"
                          : "text-white transition-colors group-hover:text-[#e06d88]"
                      }`}
                    >
                      {honoree.name}
                    </h3>
                    <p
                      className={`mt-1 text-xs font-semibold tracking-wider uppercase ${
                        honoree.isPlaceholder
                          ? "text-white/30"
                          : "text-[#e06d88]"
                      }`}
                    >
                      {honoree.role}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. Photo Gallery Grid */}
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

          <GalleryBento items={GALLERY_ITEMS} />
        </div>
      </section>

      {/* 8. Upcoming General Meeting Spotlight */}
      {nextMeeting && (
        <section className="bg-[#1b1537] py-20">
          <div className="mx-auto max-w-6xl px-6">
            <RevealMask delay={0.1}>
              <div className="overflow-hidden rounded-3xl border border-[#551323]/60 bg-gradient-to-br from-[#28125d]/90 via-[#1f1347] to-[#1b1537] p-8 shadow-2xl sm:p-10">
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
          </div>
        </section>
      )}
    </div>
  );
}
