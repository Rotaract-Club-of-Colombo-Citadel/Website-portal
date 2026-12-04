"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Sparkles,
  Users,
} from "lucide-react";
import { CLUB_AVENUES, type ClubAvenue } from "@/lib/types";

const SKILL_OPTIONS = [
  "Graphic Design",
  "Photography & Video",
  "Sponsorships & Corporate Outreach",
  "Event Logistics",
  "Copywriting & PR",
  "Public Speaking & Moderation",
  "Software / Web Tech",
  "Sports & Athletics",
];

export default function JoinPage() {
  const [selectedAvenues, setSelectedAvenues] = useState<ClubAvenue[]>([
    "Community Service",
  ]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    reference_code: string;
    isDuplicate: boolean;
    nextMeeting: {
      title: string;
      start_time: string;
      venue: string;
    } | null;
    submittedEmail: string;
  } | null>(null);

  function toggleAvenue(ave: ClubAvenue) {
    setSelectedAvenues((prev) => {
      if (prev.includes(ave)) {
        return prev.filter((x) => x !== ave);
      }
      if (prev.length >= 2) {
        return [prev[1], ave];
      }
      return [...prev, ave];
    });
  }

  function toggleSkill(skill: string) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((x) => x !== skill) : [...prev, skill]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (selectedAvenues.length === 0) {
      setError("Please select at least 1 preferred avenue of service.");
      return;
    }

    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim();

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fd.get("full_name"),
          email,
          phone: fd.get("phone"),
          occupation_or_university: fd.get("occupation_or_university"),
          preferred_avenues: selectedAvenues,
          skills: selectedSkills,
          motivation_statement: fd.get("motivation_statement"),
          website_honeypot: fd.get("website_honeypot") || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review your application details.");
        return;
      }
      setResult({
        reference_code: data.reference_code,
        isDuplicate: Boolean(data.isDuplicate),
        nextMeeting: data.nextMeeting ?? null,
        submittedEmail: email,
      });
    } catch {
      setError("Network error submitting your application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* Value Proposition Hero */}
      <section className="bg-citadel-hero py-16 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                Prospective Intake 2026–27
              </span>
              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Join Rotaract Colombo Citadel
              </h1>
              <p className="mt-3 text-base text-white/85">
                Complete this 2-minute application to get invited to our
                upcoming General Meeting. District registration fields (NIC,
                photo, CV) are only requested once you reach Orientation.
              </p>
            </div>
            <Link
              href="/join/status"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-[#28125D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#351979]"
            >
              Already Applied? Track Status →
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Award,
                title: "Executive & Project Leadership",
                text: "Spearhead real budgets, sponsorships, and flagship service initiatives.",
              },
              {
                icon: Users,
                title: "Rotarian Career Mentorship",
                text: "Direct access to industry veterans from our sponsoring Rotary Club.",
              },
              {
                icon: Globe2,
                title: "Twin-Clubs, Rotasia & RCL",
                text: "Represent Colombo Citadel internationally and on the sports arena.",
              },
            ].map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm"
              >
                <b.icon className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <h2 className="mt-2.5 text-base font-extrabold">{b.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-white/80">
                  {b.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        {result ? (
          <div
            role="status"
            className="space-y-6 rounded-3xl border border-[#DDD6EA] bg-white p-8 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2
                className="h-10 w-10 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-2xl font-black text-[#1B1537]">
                  {result.isDuplicate
                    ? "Active Application Located!"
                    : "Application Submitted!"}
                </h2>
                <p className="text-sm text-[#564D6E]">
                  Save your personal reference code to track your onboarding
                  stage at any time.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#1B1537] p-6 text-white">
              <p className="text-xs font-bold tracking-wider text-rose-200 uppercase">
                Your Applicant Reference Code
              </p>
              <p className="mt-1 font-mono text-3xl font-black tracking-wider">
                {result.reference_code}
              </p>
              <p className="mt-2 text-xs text-white/75">
                Registered Email: <strong>{result.submittedEmail}</strong>
              </p>
            </div>

            {result.nextMeeting && (
              <div className="rounded-2xl border border-[#28125D]/25 bg-[#F2EFF8] p-5">
                <p className="text-xs font-extrabold text-[#551323] uppercase">
                  Next Step — Attend & Build Your Orientation Score
                </p>
                <p className="mt-1 text-base font-extrabold text-[#1B1537]">
                  {result.nextMeeting.title}
                </p>
                <p className="mt-1 text-xs text-[#564D6E]">
                  Venue: {result.nextMeeting.venue} • Mention your name at the
                  Sergeant-at-Arms desk to log prospective check-in credit.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/join/status?email=${encodeURIComponent(
                  result.submittedEmail
                )}&code=${encodeURIComponent(result.reference_code)}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#551323] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e]"
              >
                Open My Status Tracker
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-[#DDD6EA] px-5 py-3 text-sm font-bold text-[#1B1537] hover:bg-[#F2EFF8]"
              >
                Browse Upcoming Meetings
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-labelledby="join-form-heading"
            className="space-y-6 rounded-3xl border border-[#DDD6EA] bg-white p-6 shadow-xs sm:p-10"
          >
            <div>
              <h2
                id="join-form-heading"
                className="text-2xl font-black text-[#1B1537]"
              >
                Prospective Membership Application
              </h2>
              <p className="mt-1 text-sm text-[#564D6E]">
                Fields marked with <span aria-hidden="true">*</span> are
                required.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800"
              >
                {error}
              </div>
            )}

            {/* Anti-spam Honeypot */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="website_honeypot">Leave this field empty</label>
              <input
                id="website_honeypot"
                name="website_honeypot"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div>
              <label
                htmlFor="join-full-name"
                className="mb-1 block text-sm font-bold text-[#1B1537]"
              >
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="join-full-name"
                name="full_name"
                type="text"
                required
                autoComplete="name"
                className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="join-email"
                  className="mb-1 block text-sm font-bold text-[#1B1537]"
                >
                  Email Address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="join-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                />
              </div>

              <div>
                <label
                  htmlFor="join-phone"
                  className="mb-1 block text-sm font-bold text-[#1B1537]"
                >
                  Phone / WhatsApp Number <span aria-hidden="true">*</span>
                </label>
                <input
                  id="join-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+94 77 ..."
                  className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="join-uni"
                className="mb-1 block text-sm font-bold text-[#1B1537]"
              >
                University, Institute, or Workplace{" "}
                <span aria-hidden="true">*</span>
              </label>
              <input
                id="join-uni"
                name="occupation_or_university"
                type="text"
                required
                autoComplete="organization"
                placeholder="e.g. University of Colombo / MAS Holdings"
                className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
              />
            </div>

            <fieldset
              aria-describedby="avenue-limit-hint"
              className="space-y-2.5"
            >
              <legend className="text-sm font-bold text-[#1B1537]">
                Preferred Avenues of Service (Choose up to 2){" "}
                <span aria-hidden="true">*</span>
              </legend>
              <p id="avenue-limit-hint" className="text-xs text-[#564D6E]">
                Selected: {selectedAvenues.length} / 2 avenues.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {CLUB_AVENUES.map((ave) => {
                  const checked = selectedAvenues.includes(ave);
                  const id = `ave-${ave.replace(/\s+/g, "-")}`;
                  return (
                    <div
                      key={ave}
                      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition ${
                        checked
                          ? "border-[#551323] bg-[#551323]/8 font-bold text-[#1B1537]"
                          : "border-[#DDD6EA] text-[#1B1537]"
                      }`}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAvenue(ave)}
                      />
                      <label htmlFor={id} className="cursor-pointer">
                        {ave}
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-[#1B1537]">
                Skills & Interests (Optional)
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {SKILL_OPTIONS.map((skill) => {
                  const checked = selectedSkills.includes(skill);
                  const id = `skill-${skill.replace(/\W+/g, "-")}`;
                  return (
                    <div
                      key={skill}
                      className="flex items-center gap-2.5 rounded-xl border border-[#DDD6EA] px-3.5 py-2.5 text-sm"
                    >
                      <input
                        id={id}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSkill(skill)}
                      />
                      <label htmlFor={id} className="cursor-pointer">
                        {skill}
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="join-motivation"
                className="mb-1 block text-sm font-bold text-[#1B1537]"
              >
                Why would you like to join Colombo Citadel?{" "}
                <span aria-hidden="true">*</span>
              </label>
              <span
                id="motivation-hint"
                className="mb-1.5 block text-xs text-[#564D6E]"
              >
                2–4 sentences about what excites you most (minimum 20
                characters).
              </span>
              <textarea
                id="join-motivation"
                name="motivation_statement"
                required
                minLength={20}
                rows={4}
                aria-describedby="motivation-hint"
                className="w-full rounded-xl border border-[#767676] p-3.5"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] w-full rounded-xl bg-[#551323] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#6d192e] disabled:opacity-60"
            >
              {submitting
                ? "Submitting Application..."
                : "Submit Membership Application"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
