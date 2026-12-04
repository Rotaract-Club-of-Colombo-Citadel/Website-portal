import type { Metadata } from "next";
import { Calendar, MapPin } from "lucide-react";
import { listPublicEvents } from "@/lib/db";
import { EventRsvpModal } from "@/components/EventRsvpModal";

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
    <div>
      <section className="bg-citadel-hero py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-extrabold tracking-widest text-rose-200 uppercase">
            Meetings, Fellowships & Projects
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Public Event Calendar
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/85">
            Prospective members, visiting Rotaractors, and guests are welcome at
            our General Meetings and open community projects.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-2xl font-black text-[#1B1537]">
          Upcoming Assemblies & Initiatives ({upcoming.length})
        </h2>

        <div className="mt-6 space-y-5">
          {upcoming.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between gap-6 rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs md:flex-row md:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#28125D] px-3 py-1 text-xs font-bold text-white">
                    {ev.event_type.replace("_", " ")}
                  </span>
                  <span className="rounded-full bg-[#551323]/10 px-3 py-1 text-xs font-bold text-[#551323]">
                    {ev.avenue}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-[#1B1537]">
                  {ev.title}
                </h3>
                <p className="max-w-3xl text-sm text-[#564D6E]">{ev.summary}</p>
                <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-[#1B1537]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#551323]" aria-hidden="true" />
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
                    <MapPin className="h-4 w-4 text-[#28125D]" aria-hidden="true" />
                    {ev.venue}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <EventRsvpModal eventId={ev.id} eventTitle={ev.title} />
              </div>
            </article>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-black text-[#1B1537]">
          Recent Completed Events
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {completed.map((ev) => (
            <article
              key={ev.id}
              className="rounded-2xl border border-[#DDD6EA] bg-white p-5"
            >
              <span className="text-xs font-bold text-[#551323]">
                {ev.avenue}
              </span>
              <h3 className="mt-1 text-base font-extrabold text-[#1B1537]">
                {ev.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#564D6E]">
                {ev.summary}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#28125D]">
                {new Date(ev.start_time).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
