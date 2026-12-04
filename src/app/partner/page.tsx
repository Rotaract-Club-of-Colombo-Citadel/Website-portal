"use client";

import { useState } from "react";
import { CheckCircle2, Handshake } from "lucide-react";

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
    <div>
      <section className="bg-citadel-hero py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-extrabold tracking-widest text-rose-200 uppercase">
            Corporate Sponsors, Twin-Clubs & NGOs
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Partner With Colombo Citadel
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/85">
            Collaborate on CSR education & sustainability projects, initiate an
            international Twin-Club agreement, or sponsor flagship youth events.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        {submitted ? (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm"
          >
            <CheckCircle2
              className="mx-auto h-12 w-12 text-emerald-600"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-2xl font-black text-[#1B1537]">
              Partnership Inquiry Received
            </h2>
            <p className="mt-2 text-sm text-[#564D6E]">
              Our President, Secretary, and relevant Avenue Director have logged
              your inquiry and will respond within 48 hours.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="flex items-center gap-3 border-b border-[#DDD6EA] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#28125D] text-white">
                <Handshake className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#1B1537]">
                  Official Partnership & Twin-Club Desk
                </h2>
                <p className="text-xs text-[#564D6E]">
                  Direct to the Executive Board of Rotaract Club of Colombo Citadel
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="partner-org"
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
                >
                  Organization / Rotaract Club <span aria-hidden="true">*</span>
                </label>
                <input
                  id="partner-org"
                  name="organization_name"
                  type="text"
                  required
                  autoComplete="organization"
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5"
                />
              </div>
              <div>
                <label
                  htmlFor="partner-contact"
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
                >
                  Contact Person <span aria-hidden="true">*</span>
                </label>
                <input
                  id="partner-contact"
                  name="contact_name"
                  type="text"
                  required
                  autoComplete="name"
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="partner-email"
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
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
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5"
                />
              </div>
              <div>
                <label
                  htmlFor="partner-phone"
                  className="mb-1 block text-sm font-semibold text-[#1B1537]"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="partner-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  className="w-full rounded-lg border border-[#767676] px-3.5 py-2.5"
                />
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-[#1B1537]">
                Collaboration Category <span aria-hidden="true">*</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  ["SPONSORSHIP", "Corporate CSR / Event Sponsorship"],
                  ["TWIN_CLUB", "International Twin-Club / Joint Project"],
                  ["COMMUNITY_PROJECT", "School / Community Outreach Request"],
                  ["GENERAL", "Media or General Inquiry"],
                ].map(([val, label], i) => (
                  <div
                    key={val}
                    className="flex items-center gap-2 rounded-lg border border-[#DDD6EA] px-3 py-2.5 text-sm"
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
                className="mb-1 block text-sm font-semibold text-[#1B1537]"
              >
                Proposal or Message <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="partner-msg"
                name="message"
                rows={4}
                required
                minLength={15}
                className="w-full rounded-lg border border-[#767676] p-3.5"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-xl bg-[#551323] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e] disabled:opacity-60"
            >
              {submitting ? "Sending Proposal..." : "Submit Partnership Proposal"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
