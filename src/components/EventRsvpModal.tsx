"use client";

import { useRef, useState } from "react";
import { CalendarCheck, CheckCircle2, X } from "lucide-react";

interface EventRsvpModalProps {
  eventId: string;
  eventTitle: string;
  buttonLabel?: string;
  variant?: "crimson" | "outline";
}

export function EventRsvpModal({
  eventId,
  eventTitle,
  buttonLabel = "RSVP / Guest Register",
  variant = "crimson",
}: EventRsvpModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function openDialog() {
    setDoneMessage(null);
    setError(null);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: eventId,
          full_name: fd.get("full_name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          attendee_type: fd.get("attendee_type"),
          club_or_org: fd.get("club_or_org"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save RSVP.");
        return;
      }
      setDoneMessage(
        data.alreadyRegistered
          ? "You are already on the guest/RSVP list for this event!"
          : "RSVP confirmed! See you at the venue."
      );
    } catch {
      setError("Network error while submitting RSVP.");
    } finally {
      setSubmitting(false);
    }
  }

  const triggerClasses =
    variant === "crimson"
      ? "inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#551323] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#6d192e]"
      : "inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#28125D]/30 bg-white px-4 py-2.5 text-sm font-bold text-[#1B1537] hover:bg-[#FAF9FC]";

  const titleId = `rsvp-dialog-title-${eventId}`;

  return (
    <>
      <button type="button" onClick={openDialog} className={triggerClasses}>
        <CalendarCheck className="h-4 w-4" aria-hidden="true" />
        {buttonLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-full max-w-lg rounded-2xl border border-[#DDD6EA] bg-white p-0 text-[#1B1537] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD6EA] bg-[#1B1537] px-6 py-4 text-white">
          <div>
            <p className="text-xs font-bold tracking-wider text-rose-200 uppercase">
              Event Registration
            </p>
            <h2 id={titleId} className="mt-0.5 text-lg font-bold">
              {eventTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close registration dialog"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {doneMessage ? (
            <div role="status" className="space-y-4 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-emerald-600"
                aria-hidden="true"
              />
              <p className="text-base font-bold text-[#1B1537]">{doneMessage}</p>
              <p className="text-sm text-[#564D6E]">
                Prospective members who attend and check in with the
                Sergeant-at-Arms automatically build their Orientation
                Eligibility Score.
              </p>
              <button
                type="button"
                onClick={closeDialog}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#28125D] px-6 py-2.5 text-sm font-bold text-white"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor={`rsvp-name-${eventId}`}
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
                >
                  Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id={`rsvp-name-${eventId}`}
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5 text-[#1B1537]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`rsvp-email-${eventId}`}
                    className="mb-1 block text-sm font-semibold text-[#1B1537]"
                  >
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`rsvp-email-${eventId}`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5 text-[#1B1537]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`rsvp-phone-${eventId}`}
                    className="mb-1 block text-sm font-semibold text-[#1B1537]"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id={`rsvp-phone-${eventId}`}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5 text-[#1B1537]"
                  />
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[#1B1537]">
                  Attendee Category
                </legend>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    ["PROSPECTIVE", "Prospective Member"],
                    ["GUEST", "Public Guest"],
                    ["VISITING_ROTARACTOR", "Visiting Rotaractor"],
                    ["MEMBER", "Citadel Member"],
                  ].map(([value, label], i) => (
                    <div
                      key={value}
                      className="flex items-center gap-2 rounded-lg border border-[#DDD6EA] px-3 py-2"
                    >
                      <input
                        type="radio"
                        id={`rsvp-type-${eventId}-${value}`}
                        name="attendee_type"
                        value={value}
                        defaultChecked={i === 0}
                      />
                      <label htmlFor={`rsvp-type-${eventId}-${value}`}>
                        {label}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor={`rsvp-org-${eventId}`}
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
                >
                  University, Workplace, or Visiting Club
                </label>
                <input
                  id={`rsvp-org-${eventId}`}
                  name="club_or_org"
                  type="text"
                  autoComplete="organization"
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5 text-[#1B1537]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeDialog}
                  className="min-h-[44px] rounded-lg border border-[#DDD6EA] px-4 py-2 text-sm font-semibold text-[#1B1537]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-lg bg-[#551323] px-5 py-2 text-sm font-bold text-white hover:bg-[#6d192e] disabled:opacity-60"
                >
                  {submitting ? "Confirming..." : "Confirm RSVP"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
