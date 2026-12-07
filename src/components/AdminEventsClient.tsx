"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MonitorPlay, Plus, X } from "lucide-react";
import { CLUB_AVENUES, type ClubEvent, type Member } from "@/lib/types";

export function AdminEventsClient({
  events,
  actor,
}: {
  events: ClubEvent[];
  actor: Member;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fd.get("title"),
          summary: fd.get("summary"),
          description: fd.get("description"),
          avenue: fd.get("avenue"),
          event_type: fd.get("event_type"),
          start_time: new Date(String(fd.get("start_time"))).toISOString(),
          end_time: new Date(String(fd.get("end_time"))).toISOString(),
          venue: fd.get("venue"),
          is_public: fd.get("is_public") === "on",
          is_flagship: fd.get("is_flagship") === "on",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create event.");
        return;
      }
      dialogRef.current?.close();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
            Events, Projects & Venue Projector QR
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Avenue Directors can publish initiatives under their avenue and
            launch the rotating 60-second HMAC projector QR for self check-ins.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            dialogRef.current?.showModal();
          }}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#551323] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#721a30]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Event / Project
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((ev) => (
          <article
            key={ev.id}
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#551323] px-3 py-1 text-[11px] font-semibold text-white">
                  {ev.avenue}
                </span>
                <span className="text-xs font-semibold text-white/60">
                  {ev.event_type.replace("_", " ")}
                </span>
              </div>
              <h2 className="mt-3 font-heading text-lg font-bold text-white">
                {ev.title}
              </h2>
              <p className="mt-1 text-xs text-white/65">{ev.venue}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="text-xs font-semibold text-white/80">
                {new Date(ev.start_time).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>

              <Link
                href={`/admin/events/${ev.id}/display`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1b1537] px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-[#28125D]"
              >
                <MonitorPlay className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                Open Venue Projector QR
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Create Event Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="create-event-title"
        className="m-auto w-full max-w-xl rounded-2xl border border-[#DDD6EA] bg-white p-0 text-[#1B1537] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#DDD6EA] bg-[#1B1537] px-6 py-4 text-white">
          <h2 id="create-event-title" className="text-lg font-black">
            Create Club Event / Project
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="ev-title"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Title
            </label>
            <input
              id="ev-title"
              name="title"
              type="text"
              required
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ev-avenue"
                className="mb-1 block text-xs font-bold uppercase"
              >
                Avenue
              </label>
              <select
                id="ev-avenue"
                name="avenue"
                defaultValue={actor.avenue ?? "Community Service"}
                className="w-full rounded-xl border border-[#767676] px-3 py-2 text-sm"
              >
                {CLUB_AVENUES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="ev-type"
                className="mb-1 block text-xs font-bold uppercase"
              >
                Event Type
              </label>
              <select
                id="ev-type"
                name="event_type"
                defaultValue="PROJECT"
                className="w-full rounded-xl border border-[#767676] px-3 py-2 text-sm"
              >
                <option value="GENERAL_MEETING">General Meeting</option>
                <option value="PROJECT">Avenue Project</option>
                <option value="FELLOWSHIP">Fellowship</option>
                <option value="DISTRICT_EVENT">District Event</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ev-start"
                className="mb-1 block text-xs font-bold uppercase"
              >
                Start Time
              </label>
              <input
                id="ev-start"
                name="start_time"
                type="datetime-local"
                required
                defaultValue="2026-12-20T15:00"
                className="w-full rounded-xl border border-[#767676] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="ev-end"
                className="mb-1 block text-xs font-bold uppercase"
              >
                End Time
              </label>
              <input
                id="ev-end"
                name="end_time"
                type="datetime-local"
                required
                defaultValue="2026-12-20T18:00"
                className="w-full rounded-xl border border-[#767676] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ev-venue"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Venue
            </label>
            <input
              id="ev-venue"
              name="venue"
              type="text"
              required
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="ev-summary"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Short Summary
            </label>
            <input
              id="ev-summary"
              name="summary"
              type="text"
              required
              minLength={10}
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="ev-desc"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Full Description
            </label>
            <textarea
              id="ev-desc"
              name="description"
              rows={3}
              required
              minLength={10}
              className="w-full rounded-xl border border-[#767676] p-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <input
                id="ev-public"
                name="is_public"
                type="checkbox"
                defaultChecked
              />
              <label htmlFor="ev-public">Show on Public Calendar</label>
            </div>
            <div className="flex items-center gap-2">
              <input id="ev-flagship" name="is_flagship" type="checkbox" />
              <label htmlFor="ev-flagship">Feature in &ldquo;Our Work&rdquo;</label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-[44px] rounded-xl border border-[#DDD6EA] px-4 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] rounded-xl bg-[#551323] px-5 text-xs font-extrabold text-white"
            >
              {submitting ? "Creating..." : "Publish Event"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
