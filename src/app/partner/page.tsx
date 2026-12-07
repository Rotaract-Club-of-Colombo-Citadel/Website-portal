"use client";

import { useState } from "react";
import { CheckCircle2, Handshake } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { RevealMask } from "@/components/MotionPrimitives";

export default function PartnerPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          kind: "PARTNER_INQUIRY",
          organization_name: fd.get("organization_name"),
          contact_name: fd.get("contact_name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          inquiry_type: fd.get("inquiry_type"),
          message: fd.get("message"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit inquiry.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while sending inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pb-24">
      <PageHero
        badge="Corporate Sponsors, Twin-Clubs & NGOs"
        title="Partner With Colombo Citadel"
        subtitle="[PLACEHOLDER] Collaborate on CSR education & sustainability projects, initiate an international Twin-Club agreement, or sponsor flagship youth events."
      />

      <section className="mx-auto max-w-3xl px-6 pt-14">
        <RevealMask>
          {submitted ? (
          <div
            role="status"
            className="rounded-3xl border border-emerald-400/30 bg-[#28125d]/50 p-10 text-center backdrop-blur-md"
          >
            <CheckCircle2
              className="mx-auto h-12 w-12 text-emerald-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-heading text-2xl font-bold text-white">
              Partnership Inquiry Received
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Our President, Secretary, and relevant Avenue Director have logged
              your inquiry and will respond within 48 hours.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-8"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#551323] text-white">
                <Handshake className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-white">
                  Official Partnership & Twin-Club Desk
                </h2>
                <p className="text-xs text-white/65">
                  Direct to the Executive Board of Rotaract Club of Colombo Citadel
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/30 bg-[#551323]/60 px-4 py-3 text-sm font-semibold text-rose-100"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="partner-org"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                >
                  Organization / Rotaract Club <span aria-hidden="true">*</span>
                </label>
                <input
                  id="partner-org"
                  name="organization_name"
                  type="text"
                  required
                  autoComplete="organization"
                  className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="partner-contact"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                >
                  Contact Person <span aria-hidden="true">*</span>
                </label>
                <input
                  id="partner-contact"
                  name="contact_name"
                  type="text"
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="partner-email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                >
                  Official Email <span aria-hidden="true">*</span>
                </label>
                <input
                  id="partner-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="partner-phone"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="partner-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                Collaboration Category <span aria-hidden="true">*</span>
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  ["SPONSORSHIP", "Corporate CSR / Event Sponsorship"],
                  ["TWIN_CLUB", "International Twin-Club / Joint Project"],
                  ["COMMUNITY_PROJECT", "School / Community Outreach Request"],
                  ["GENERAL", "Media or General Inquiry"],
                ].map(([val, label], i) => (
                  <div
                    key={val}
                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#1b1537]/70 px-3.5 py-2.5 text-xs text-white"
                  >
                    <input
                      type="radio"
                      id={`inq-${val}`}
                      name="inquiry_type"
                      value={val}
                      defaultChecked={i === 0}
                    />
                    <label htmlFor={`inq-${val}`}>{label}</label>
                  </div>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="partner-msg"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
              >
                Proposal or Message <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="partner-msg"
                name="message"
                rows={4}
                required
                minLength={15}
                className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 p-3.5 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-full bg-[#551323] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(85,19,35,0.45)] transition hover:bg-[#721a30] disabled:opacity-60"
            >
              {submitting ? "Sending Proposal..." : "Submit Partnership Proposal"}
            </button>
          </form>
        )}
        </RevealMask>
      </section>
    </div>
  );
}
