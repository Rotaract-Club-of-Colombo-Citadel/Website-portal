"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Award, CheckCircle2, Clock, FileCheck2, Search } from "lucide-react";
import type { ApplicationStage } from "@/lib/types";

interface ApplicantStatusView {
  full_name: string;
  reference_code: string;
  stage: ApplicationStage;
  preferred_avenues: string[];
  interview_at: string | null;
  orientationScore: number;
  hasSubmittedDistrictDetails: boolean;
  submitted_at: string;
  updated_at: string;
}

const ORDERED_STAGES: Array<{ key: ApplicationStage; label: string }> = [
  { key: "APPLIED", label: "Applied" },
  { key: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
  { key: "ORIENTATION", label: "Orientation & Guest Attendance" },
  { key: "APPROVED", label: "Approved & Inducted" },
];

function StatusTrackerInner() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [app, setApp] = useState<ApplicantStatusView | null>(null);

  // Secondary orientation details
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);

  async function runLookup(targetEmail: string, targetCode: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/join/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          reference_code: targetCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Application not found.");
        setApp(null);
        return;
      }
      setApp(data.application);
    } catch {
      setError("Network error checking application status.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const e = searchParams.get("email");
    const c = searchParams.get("code");
    if (e && c) {
      runLookup(e, c);
    }
  }, [searchParams]);

  async function handleOrientationSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!app) return;
    setSavingDetails(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/join/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          reference_code: app.reference_code,
          date_of_birth: fd.get("date_of_birth"),
          nic_passport: fd.get("nic_passport"),
          cv_url: fd.get("cv_url"),
          photo_url: fd.get("photo_url"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save District details.");
        return;
      }
      setDetailsSaved(true);
      await runLookup(email, app.reference_code);
    } finally {
      setSavingDetails(false);
    }
  }

  const currentIdx = app
    ? ORDERED_STAGES.findIndex((s) => s.key === app.stage)
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#e06d88] uppercase">
              Onboarding Portal
            </p>
            <h1 className="mt-1 font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
              Applicant Status Tracker
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setEmail("shayne.silva@example.com");
              setCode("RACC-2601");
              runLookup("shayne.silva@example.com", "RACC-2601");
            }}
            className="rounded-full border border-white/20 bg-[#140f2b]/70 px-4 py-2 text-xs font-semibold text-white hover:border-[#e06d88] hover:bg-[#28125D]"
          >
            Try Sample Applicant (RACC-2601)
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLookup(email, code);
          }}
          className="mt-6 grid gap-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-6">
            <label
              htmlFor="track-email"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
            >
              Application Email
            </label>
            <input
              id="track-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="track-code"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
            >
              Reference Code
            </label>
            <input
              id="track-code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="RACC-2601"
              className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder:text-white/40"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-[#551323] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#721a30]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? "..." : "Track"}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-400/30 bg-[#551323]/60 p-4 text-sm font-semibold text-rose-100"
          >
            {error}
          </div>
        )}
      </div>

      {app && (
        <div className="mt-8 space-y-6">
          {/* Progress Card */}
          <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="font-mono text-xs font-bold text-[#e06d88]">
                  {app.reference_code}
                </span>
                <h2 className="font-heading text-2xl font-bold text-white">
                  {app.full_name}
                </h2>
                <p className="text-xs text-white/65">
                  Preferred Avenues: {app.preferred_avenues.join(" • ")}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-[#140f2b] px-5 py-3 text-white">
                <span className="block text-[11px] text-[#e06d88] uppercase">
                  Orientation Eligibility Score
                </span>
                <span className="mt-0.5 flex items-center gap-2 text-xl font-black">
                  <Award className="h-5 w-5 text-[#e06d88]" aria-hidden="true" />
                  {app.orientationScore} / 2 Events Attended
                </span>
              </div>
            </div>

            {app.stage === "REJECTED" ? (
              <div className="mt-6 rounded-xl border border-white/10 bg-[#140f2b]/70 p-4 text-sm text-white/75">
                This application is currently closed for the active intake
                window. Reach out to our Membership Director for future intakes.
              </div>
            ) : (
              <nav aria-label="Onboarding stage progress" className="mt-6">
                <ol className="grid gap-3 sm:grid-cols-4">
                  {ORDERED_STAGES.map((s, idx) => {
                    const done = idx < currentIdx || app.stage === "APPROVED";
                    const current = s.key === app.stage && app.stage !== "APPROVED";
                    return (
                      <li
                        key={s.key}
                        aria-current={current ? "step" : undefined}
                        className={`rounded-2xl border p-4 ${
                          current
                            ? "border-[#551323] bg-[#551323]/40"
                            : done
                            ? "border-white/20 bg-[#28125d]/70"
                            : "border-white/10 bg-[#140f2b]/60"
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold">
                          {done ? (
                            <CheckCircle2
                              className="h-4 w-4 text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock
                              className={`h-4 w-4 ${
                                current ? "text-[#e06d88]" : "text-white/50"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="text-white/75">Step {idx + 1}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-white">
                          {s.label}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            {app.interview_at && (
              <div className="mt-6 rounded-xl border border-white/15 bg-[#140f2b]/75 p-4 text-sm text-white/85">
                <strong className="text-[#e06d88]">Scheduled Interview:</strong>{" "}
                {new Date(app.interview_at).toLocaleString("en-GB", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </div>
            )}
          </div>

          {/* Step 2 Secondary District Registration Form (Unlocked at Interview / Orientation) */}
          {(app.stage === "ORIENTATION" ||
            app.stage === "INTERVIEW_SCHEDULED") && (
            <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="flex items-start gap-3">
                <FileCheck2
                  className="mt-1 h-6 w-6 shrink-0 text-[#e06d88]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-heading text-lg font-bold text-white">
                    Stage 2: District 3220 Induction Details
                  </h3>
                  <p className="text-sm text-white/70">
                    {app.hasSubmittedDistrictDetails
                      ? "Your District registration details are on file! You may update them below if needed."
                      : "Now that you have progressed to onboarding, please submit your DOB and NIC/Passport for official Rotary International registration."}
                  </p>
                </div>
              </div>

              {detailsSaved && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-950/50 p-3 text-sm font-bold text-emerald-200"
                >
                  District registration details saved!
                </div>
              )}

              <form
                onSubmit={handleOrientationSubmit}
                className="mt-5 grid gap-4 sm:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="orient-dob"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                  >
                    Date of Birth <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="orient-dob"
                    name="date_of_birth"
                    type="date"
                    required
                    defaultValue="2003-05-24"
                    className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-nic"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                  >
                    NIC or Passport Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="orient-nic"
                    name="nic_passport"
                    type="text"
                    required
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="e.g. 200314502918"
                    className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-photo"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                  >
                    Formal Headshot Link (Drive / Cloud URL)
                  </label>
                  <input
                    id="orient-photo"
                    name="photo_url"
                    type="url"
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-cv"
                    className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
                  >
                    CV / LinkedIn Profile URL (Optional)
                  </label>
                  <input
                    id="orient-cv"
                    name="cv_url"
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingDetails}
                    className="min-h-[48px] rounded-full bg-[#551323] px-6 py-3 text-sm font-semibold text-white hover:bg-[#721a30]"
                  >
                    {savingDetails
                      ? "Saving Details..."
                      : "Save District Registration Details"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function JoinStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-[#564D6E]">
          Loading status tracker...
        </div>
      }
    >
      <StatusTrackerInner />
    </Suspense>
  );
}
