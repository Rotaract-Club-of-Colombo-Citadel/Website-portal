import type { Metadata } from "next";
import { Calendar, MapPin } from "lucide-react";
import { listPublicEvents } from "@/lib/db";
import { EventRsvpModal } from "@/components/EventRsvpModal";
import { PageHero } from "@/components/PageHero";
import {
  RevealMask,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Club Calendar & Events",
};

export const dynamic = "force-dynamic";

export default function EventsPage() {
  const events = listPublicEvents();
  const nowIso = "2026-12-03T00:00:00.000Z";
  const upcoming = events
    .filter((e) => e.end_time >= nowIso)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));
  const completed = events.filter((e) => e.end_time < nowIso);

  return (
    <div className="pb-24">
      <PageHero
        badge="Meetings, Fellowships & Projects"
        title="Public Event Calendar"
        subtitle="[PLACEHOLDER] Prospective members, visiting Rotaractors, and guests are welcome at our General Meetings and open community projects."
      />

      <section className="mx-auto max-w-6xl px-6 pt-14">
        <div className="flex items-center gap-4">
          <RevealMask>
            <h2 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
              Upcoming Assemblies ({upcoming.length})
            </h2>
          </RevealMask>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <StaggerGroup className="mt-8 space-y-5">
          {upcoming.map((ev) => (
            <StaggerItem
              key={ev.id}
              className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md transition-all hover:border-[#551323] md:flex-row md:items-center"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#28125D] px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15">
                    {ev.event_type.replace("_", " ")}
                  </span>
                  <span className="rounded-full bg-[#551323] px-3 py-1 text-[11px] font-semibold text-white">
                    {ev.avenue}
                  </span>
                </div>
                <h3 className="font-heading text-xl font-bold text-white">
                  [PLACEHOLDER] {ev.title}
                </h3>
                <p className="max-w-3xl text-sm text-white/70">{ev.summary}</p>
                <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-white/80">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                    {new Date(ev.start_time).toLocaleString("en-GB", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                    {ev.venue}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <EventRsvpModal eventId={ev.id} eventTitle={ev.title} />
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <div className="mt-16 flex items-center gap-4">
          <RevealMask>
            <h2 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
              Recent Completed Events
            </h2>
          </RevealMask>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <StaggerGroup className="mt-8 grid gap-5 md:grid-cols-3">
          {completed.map((ev) => (
            <StaggerItem
              key={ev.id}
              className="rounded-3xl border border-white/10 bg-[#28125d]/35 p-6 backdrop-blur-md"
            >
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#e06d88]">
                {ev.avenue}
              </span>
              <h3 className="mt-2 font-heading text-base font-bold text-white">
                [PLACEHOLDER] {ev.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                {ev.summary}
              </p>
              <p className="mt-4 text-xs font-medium text-white/50">
                {new Date(ev.start_time).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>
    </div>
  );
}
