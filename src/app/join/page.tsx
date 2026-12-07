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
            className="space-y-6 rounded-3xl border border-white/10 bg-[#28125d]/45 p-8 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2
                className="h-10 w-10 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-heading text-2xl font-bold text-white">
                  {result.isDuplicate
                    ? "Active Application Located!"
                    : "Application Submitted!"}
                </h2>
                <p className="text-sm text-white/70">
                  Save your personal reference code to track your onboarding
                  stage at any time.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#140f2b] p-6 text-white">
              <p className="text-xs font-semibold tracking-wider text-[#e06d88] uppercase">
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
              <div className="rounded-2xl border border-[#551323]/60 bg-[#1b1537]/80 p-5">
                <p className="text-xs font-bold tracking-wider text-[#e06d88] uppercase">
                  Next Step — Attend & Build Your Orientation Score
                </p>
                <p className="mt-1 text-base font-bold text-white">
                  {result.nextMeeting.title}
                </p>
                <p className="mt-1 text-xs text-white/70">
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
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#551323] px-6 py-3 text-sm font-semibold text-white hover:bg-[#721a30]"
              >
                Open My Status Tracker
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events"
                className="inline-flex min-h-[48px] items-center rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Browse Upcoming Meetings
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-labelledby="join-form-heading"
            className="space-y-6 rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-10"
          >
            <div>
              <h2
                id="join-form-heading"
                className="font-heading text-2xl font-bold text-white"
              >
                Prospective Membership Application
              </h2>
              <p className="mt-1 text-sm text-white/65">
                Fields marked with <span aria-hidden="true">*</span> are
                required.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/30 bg-[#551323]/60 px-4 py-3 text-sm font-semibold text-rose-100"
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
                className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
              >
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="join-full-name"
                name="full_name"
                type="text"
                required
                autoComplete="name"
                className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="join-email"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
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
                  className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="join-phone"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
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
                  className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="join-uni"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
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
                className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
              />
            </div>

            <fieldset
              aria-describedby="avenue-limit-hint"
              className="space-y-2.5"
            >
              <legend className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                Preferred Avenues of Service (Choose up to 2){" "}
                <span aria-hidden="true">*</span>
              </legend>
              <p id="avenue-limit-hint" className="text-xs text-white/60">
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
                          ? "border-[#551323] bg-[#551323]/40 font-semibold text-white"
                          : "border-white/15 bg-[#140f2b]/60 text-white/80"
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
              <legend className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                Skills & Interests (Optional)
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {SKILL_OPTIONS.map((skill) => {
                  const checked = selectedSkills.includes(skill);
                  const id = `skill-${skill.replace(/\W+/g, "-")}`;
                  return (
                    <div
                      key={skill}
                      className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#140f2b]/60 px-3.5 py-2.5 text-sm text-white/85"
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
                className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
              >
                Why would you like to join Colombo Citadel?{" "}
                <span aria-hidden="true">*</span>
              </label>
              <span
                id="motivation-hint"
                className="mb-1.5 block text-xs text-white/60"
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
                className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 p-3.5 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] w-full rounded-full bg-[#551323] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(85,19,35,0.45)] transition hover:bg-[#721a30] disabled:opacity-60"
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
