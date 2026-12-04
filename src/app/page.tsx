import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  Compass,
  Globe2,
  HeartHandshake,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import {
  getClubQuickStats,
  getSiteSettings,
  listBoardTerms,
  listPublicEvents,
} from "@/lib/db";
import { EventRsvpModal } from "@/components/EventRsvpModal";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const stats = getClubQuickStats();
  const events = listPublicEvents();
  const flagshipProjects = events.filter((e) => e.is_flagship).slice(0, 4);
  const nextMeeting =
    events.find((e) => e.event_type === "GENERAL_MEETING") ?? events[0];
  const execBoard = listBoardTerms(settings.ri_year)
    .filter((b) => b.category === "EXEC")
    .slice(0, 5);

  return (
    <div>
      {/* 1. Regal Citadel Hero */}
      <section className="bg-citadel-hero relative overflow-hidden text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>
                {settings.district_code} • RI Year {settings.ri_year}: &ldquo;
                {settings.ri_theme}&rdquo;
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl sm:leading-[1.08]">
              Where Young Leaders Engineer Lasting Impact.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
              {settings.hero_subtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/join"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl bg-[#551323] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg ring-1 ring-white/20 transition hover:bg-[#6d192e]"
              >
                Apply to Join Citadel
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/work"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explore Our Work
              </Link>
            </div>
          </div>

          {/* Live Impact Counters */}
          <dl className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-[#1B1537]/75 p-6 backdrop-blur-md sm:grid-cols-4 sm:gap-8 sm:p-8">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                Active Strength
              </dt>
              <dd className="mt-1 text-3xl font-black text-white sm:text-4xl">
                {stats.activeMembers}+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                Projects Delivered
              </dt>
              <dd className="mt-1 text-3xl font-black text-white sm:text-4xl">
                {stats.completedProjects}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                Service Hours
              </dt>
              <dd className="mt-1 text-3xl font-black text-white sm:text-4xl">
                {stats.serviceHours.toLocaleString()}+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                Years of Heritage
              </dt>
              <dd className="mt-1 text-3xl font-black text-white sm:text-4xl">
                {stats.yearsOfService} Yrs
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Our Story & Three Core Rotaract Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
              Our Heritage & Mission
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1B1537] sm:text-4xl">
              Rooted in Service, Driven by Fellowship.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#564D6E]">
              Chartered under the mentorship of the{" "}
              <strong className="text-[#1B1537]">{settings.sponsor_club}</strong>{" "}
              within {settings.district_code}, the Rotaract Club of Colombo
              Citadel brings together undergraduates and young professionals to
              tackle real socio-economic challenges across Sri Lanka while
              forging lifelong leadership skills.
            </p>
            <div className="mt-6">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-extrabold text-[#28125D] hover:text-[#551323]"
              >
                Read Our Story & Meet the {settings.ri_year} Board
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
            {[
              {
                icon: Award,
                title: "Effective Leadership",
                desc: "Directing multi-avenue teams, managing project budgets, and learning directly from C-suite Rotarian mentors.",
              },
              {
                icon: HeartHandshake,
                title: "Responsible Citizenship",
                desc: "Sustainable grassroots initiatives in rural STEM education, health, and environmental stewardship.",
              },
              {
                icon: Globe2,
                title: "Global Understanding",
                desc: "Twin-Club agreements across South Asia, Rotasia delegations, and cross-border youth collaborations.",
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#28125D] text-white">
                  <pillar.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#1B1537]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#564D6E]">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Work — Flagship Projects Showcase */}
      <section className="border-y border-[#DDD6EA] bg-[#F2EFF8] py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
                Our Work Across 6 Avenues
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1B1537] sm:text-4xl">
                Flagship Initiatives & Community Footprint
              </h2>
            </div>
            <Link
              href="/work"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#28125D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1B1537]"
            >
              Filter All Avenues & Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {flagshipProjects.map((proj) => (
              <article
                key={proj.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs transition hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#551323] px-3 py-1 text-xs font-bold text-white">
                      {proj.avenue}
                    </span>
                    <span className="text-xs font-semibold text-[#564D6E]">
                      {new Date(proj.start_time).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-[#1B1537]">
                    {proj.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#564D6E]">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#DDD6EA] pt-4">
                  <dl className="grid grid-cols-3 gap-2">
                    {Object.entries(proj.impact_stats)
                      .slice(0, 3)
                      .map(([label, val]) => (
                        <div key={label}>
                          <dt className="text-[11px] font-medium text-[#564D6E]">
                            {label}
                          </dt>
                          <dd className="text-base font-black text-[#28125D]">
                            {String(val)}
                          </dd>
                        </div>
                      ))}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Upcoming General Meeting Spotlight */}
      {nextMeeting && (
        <section className="mx-auto max-w-7xl px-4 py-20">
          <div className="bg-citadel-panel rounded-3xl p-8 text-white shadow-xl sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Next Open Assembly • Prospective Guests Welcome
                </span>
                <h2 className="mt-4 text-2xl font-black sm:text-4xl">
                  {nextMeeting.title}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                  {nextMeeting.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-6 text-sm text-white/90">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-amber-300" aria-hidden="true" />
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
                    <MapPin className="h-4 w-4 text-amber-300" aria-hidden="true" />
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
                  className="text-xs font-bold text-white/85 underline underline-offset-4 hover:text-white"
                >
                  View Full Club Calendar →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Executive Board Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
              Leadership {settings.ri_year}
            </p>
            <h2 className="mt-2 text-3xl font-black text-[#1B1537]">
              Executive Committee
            </h2>
          </div>
          <Link
            href="/about#board"
            className="text-sm font-extrabold text-[#28125D] hover:text-[#551323]"
          >
            View All Directors & Past Presidents →
          </Link>
        </div>

        <ul
          role="list"
          className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
        >
          {execBoard.map((leader) => (
            <li
              key={leader.id}
              className="rounded-2xl border border-[#DDD6EA] bg-white p-5 shadow-xs"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B1537] via-[#28125D] to-[#551323] text-sm font-black text-white">
                {leader.member_name
                  .replace("Rtr. ", "")
                  .split(" ")
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")}
              </div>
              <p className="mt-4 text-xs font-bold tracking-wide text-[#551323] uppercase">
                {leader.title}
              </p>
              <p className="mt-1 text-base font-extrabold text-[#1B1537]">
                {leader.member_name}
              </p>
              {leader.email && (
                <a
                  href={`mailto:${leader.email}`}
                  className="mt-2 inline-block text-xs text-[#564D6E] hover:text-[#28125D] hover:underline"
                >
                  {leader.email}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Why Join Citadel CTA */}
      <section className="border-t border-[#DDD6EA] bg-[#1B1537] py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-rose-300 uppercase">
              <Users className="h-4 w-4" aria-hidden="true" />
              Prospective Intake Open ({settings.ri_year})
            </span>
            <h2 className="mt-2 text-3xl font-black">
              Ready to Lead, Compete, and Serve with Colombo Citadel?
            </h2>
            <p className="mt-2 text-sm text-white/80 sm:text-base">
              Apply in under 2 minutes to receive your personal reference code
              and an invitation to our next General Meeting.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/join"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#551323] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e]"
            >
              Start Application
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/join/status"
              className="inline-flex min-h-[48px] items-center rounded-xl border border-white/25 bg-[#28125D] px-5 py-3 text-sm font-bold text-white hover:bg-[#351979]"
            >
              Check Application Status
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
