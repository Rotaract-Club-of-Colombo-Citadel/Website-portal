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
      <div className="rounded-3xl border border-[#DDD6EA] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
              Onboarding Portal
            </p>
            <h1 className="mt-1 text-2xl font-black text-[#1B1537] sm:text-3xl">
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
            className="rounded-lg border border-[#28125D]/25 bg-[#F2EFF8] px-3 py-2 text-xs font-bold text-[#28125D] hover:bg-[#28125D] hover:text-white"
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
              className="mb-1 block text-xs font-bold text-[#1B1537] uppercase"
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
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="track-code"
              className="mb-1 block text-xs font-bold text-[#1B1537] uppercase"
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
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5 font-mono text-sm uppercase"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#551323] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#6d192e]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? "..." : "Track"}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800"
          >
            {error}
          </div>
        )}
      </div>

      {app && (
        <div className="mt-8 space-y-6">
          {/* Progress Card */}
          <div className="rounded-3xl border border-[#DDD6EA] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD6EA] pb-5">
              <div>
                <span className="font-mono text-xs font-bold text-[#551323]">
                  {app.reference_code}
                </span>
                <h2 className="text-2xl font-black text-[#1B1537]">
                  {app.full_name}
                </h2>
                <p className="text-xs text-[#564D6E]">
                  Preferred Avenues: {app.preferred_avenues.join(" • ")}
                </p>
              </div>

              <div className="rounded-2xl bg-[#1B1537] px-5 py-3 text-white">
                <span className="block text-[11px] text-rose-200 uppercase">
                  Orientation Eligibility Score
                </span>
                <span className="mt-0.5 flex items-center gap-2 text-xl font-black">
                  <Award className="h-5 w-5 text-amber-300" aria-hidden="true" />
                  {app.orientationScore} / 2 Events Attended
                </span>
              </div>
            </div>

            {app.stage === "REJECTED" ? (
              <div className="mt-6 rounded-xl bg-stone-100 p-4 text-sm text-stone-700">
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
                            ? "border-[#551323] bg-[#551323]/8"
                            : done
                            ? "border-[#28125D]/30 bg-[#F2EFF8]"
                            : "border-[#DDD6EA] bg-[#FAF9FC]"
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-extrabold">
                          {done ? (
                            <CheckCircle2
                              className="h-4 w-4 text-[#28125D]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock
                              className={`h-4 w-4 ${
                                current ? "text-[#551323]" : "text-[#564D6E]"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="text-[#1B1537]">Step {idx + 1}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-[#1B1537]">
                          {s.label}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            {app.interview_at && (
              <div className="mt-6 rounded-xl border border-[#28125D]/25 bg-[#F2EFF8] p-4 text-sm">
                <strong className="text-[#1B1537]">Scheduled Interview:</strong>{" "}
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
            <div className="rounded-3xl border border-[#DDD6EA] bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-start gap-3">
                <FileCheck2
                  className="mt-1 h-6 w-6 shrink-0 text-[#28125D]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-lg font-black text-[#1B1537]">
                    Stage 2: District 3220 Induction Details
                  </h3>
                  <p className="text-sm text-[#564D6E]">
                    {app.hasSubmittedDistrictDetails
                      ? "Your District registration details are on file! You may update them below if needed."
                      : "Now that you have progressed to onboarding, please submit your DOB and NIC/Passport for official Rotary International registration."}
                  </p>
                </div>
              </div>

              {detailsSaved && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-800"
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
                    className="mb-1 block text-sm font-bold text-[#1B1537]"
                  >
                    Date of Birth <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="orient-dob"
                    name="date_of_birth"
                    type="date"
                    required
                    defaultValue="2003-05-24"
                    className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-nic"
                    className="mb-1 block text-sm font-bold text-[#1B1537]"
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
                    className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-photo"
                    className="mb-1 block text-sm font-bold text-[#1B1537]"
                  >
                    Formal Headshot Link (Drive / Cloud URL)
                  </label>
                  <input
                    id="orient-photo"
                    name="photo_url"
                    type="url"
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="orient-cv"
                    className="mb-1 block text-sm font-bold text-[#1B1537]"
                  >
                    CV / LinkedIn Profile URL (Optional)
                  </label>
                  <input
                    id="orient-cv"
                    name="cv_url"
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingDetails}
                    className="min-h-[48px] rounded-xl bg-[#28125D] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#1B1537]"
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
