"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import {
  APPLICATION_STAGES,
  type ApplicationStage,
} from "@/lib/types";
import type { ProspectiveWithEligibility } from "@/lib/db";

const STAGE_TITLES: Record<ApplicationStage, string> = {
  APPLIED: "Applied",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  ORIENTATION: "Orientation",
  APPROVED: "Approved & Inducted",
  REJECTED: "Archived / Closed",
};

export function PipelineKanbanClient({
  initialApps,
  canEdit,
}: {
  initialApps: ProspectiveWithEligibility[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [apps, setApps] = useState(initialApps);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function moveStage(appId: string, nextStage: ApplicationStage) {
    setBusyId(appId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/pipeline", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: appId, stage: nextStage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ ok: false, text: data.error || "Move failed." });
        return;
      }
      setApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, stage: nextStage } : a))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function saveNotes(appId: string, notes: string) {
    await fetch("/api/admin/pipeline", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: appId, reviewer_notes: notes }),
    });
  }

  async function handleOneClickInduct(appId: string) {
    setBusyId(appId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: appId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ ok: false, text: data.error || "Induction failed." });
        return;
      }
      setApps((prev) =>
        prev.map((a) =>
          a.id === appId
            ? { ...a, stage: "APPROVED", inducted_member_id: data.member.id }
            : a
        )
      );
      setBanner({ ok: true, text: data.message });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const boardColumns: ApplicationStage[] = [
    "APPLIED",
    "INTERVIEW_SCHEDULED",
    "ORIENTATION",
    "APPROVED",
  ];

  return (
    <div className="space-y-6">
      {banner && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-bold ${
            banner.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {banner.ok && (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {!canEdit && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
          Read-only view: Only Executive Officers and the Membership Director
          can move stages or induct applicants.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-4">
        {boardColumns.map((stage) => {
          const colItems = apps.filter((a) => a.stage === stage);
          return (
            <section
              key={stage}
              aria-label={STAGE_TITLES[stage]}
              className="flex flex-col rounded-2xl border border-[#DDD6EA] bg-[#F2EFF8] p-3.5"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-extrabold tracking-wider text-[#1B1537] uppercase">
                  {STAGE_TITLES[stage]}
                </h2>
                <span className="rounded-full bg-[#28125D] px-2.5 py-0.5 text-xs font-bold text-white">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-3">
                {colItems.map((app) => {
                  const stageIdx = APPLICATION_STAGES.indexOf(app.stage);
                  const nextStage =
                    stageIdx >= 0 && stageIdx < 2
                      ? APPLICATION_STAGES[stageIdx + 1]
                      : null;

                  return (
                    <article
                      key={app.id}
                      className="space-y-3 rounded-xl border border-[#DDD6EA] bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] font-bold text-[#551323]">
                            {app.reference_code}
                          </span>
                          <h3 className="text-sm font-extrabold text-[#1B1537]">
                            {app.full_name}
                          </h3>
                          <p className="text-xs text-[#564D6E]">
                            {app.occupation_or_university}
                          </p>
                        </div>

                        <span
                          title="Orientation Eligibility Score (Events Attended)"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1B1537] px-2 py-1 text-[11px] font-bold text-white"
                        >
                          <Award
                            className="h-3 w-3 text-amber-300"
                            aria-hidden="true"
                          />
                          {app.orientationScore}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {app.preferred_avenues.map((ave) => (
                          <span
                            key={ave}
                            className="rounded bg-[#28125D]/10 px-2 py-0.5 text-[11px] font-semibold text-[#28125D]"
                          >
                            {ave}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs leading-relaxed text-[#564D6E]">
                        {app.motivation_statement}
                      </p>

                      {canEdit && (
                        <div>
                          <label
                            htmlFor={`notes-${app.id}`}
                            className="block text-[11px] font-bold text-[#1B1537]"
                          >
                            Reviewer Notes
                          </label>
                          <textarea
                            id={`notes-${app.id}`}
                            rows={2}
                            defaultValue={app.reviewer_notes || ""}
                            onBlur={(e) => saveNotes(app.id, e.target.value)}
                            placeholder="Add interview/orientation note..."
                            className="mt-1 w-full rounded-lg border border-[#DDD6EA] p-2 text-xs"
                          />
                        </div>
                      )}

                      {canEdit && app.stage !== "APPROVED" && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {nextStage && (
                            <button
                              type="button"
                              disabled={busyId === app.id}
                              onClick={() => moveStage(app.id, nextStage)}
                              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#28125D] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#1B1537]"
                            >
                              Advance
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          )}

                          {app.stage === "ORIENTATION" && (
                            <button
                              type="button"
                              disabled={busyId === app.id}
                              onClick={() => handleOneClickInduct(app.id)}
                              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#551323] px-3 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#6d192e]"
                            >
                              <Sparkles
                                className="h-3.5 w-3.5 text-amber-300"
                                aria-hidden="true"
                              />
                              One-Click Induct to Member
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
