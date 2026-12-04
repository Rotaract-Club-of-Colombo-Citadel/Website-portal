"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Link2,
  Upload,
  X,
} from "lucide-react";
import {
  CITATION_STATUSES,
  CLUB_AVENUES,
  type CitationStatus,
  type ClubEvent,
  type Member,
} from "@/lib/types";
import type { EnrichedCitation } from "@/lib/db";
import { canEditCitation, canVerifyCitation, isExecRole } from "@/lib/rbac";

export function AdminCitationsClient({
  initialCitations,
  events,
  actor,
  riYear,
}: {
  initialCitations: EnrichedCitation[];
  events: ClubEvent[];
  actor: Member;
  riYear: string;
}) {
  const router = useRouter();
  const [quarterFilter, setQuarterFilter] = useState<string>("ALL");
  const [avenueFilter, setAvenueFilter] = useState<string>("ALL");
  const [activeVaultCitation, setActiveVaultCitation] =
    useState<EnrichedCitation | null>(null);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  const vaultDialogRef = useRef<HTMLDialogElement>(null);

  const filtered = initialCitations.filter((c) => {
    const qOk = quarterFilter === "ALL" || c.quarter === quarterFilter;
    const aOk = avenueFilter === "ALL" || c.owner_avenue === avenueFilter;
    return qOk && aOk;
  });

  async function updateStatus(citationId: string, status: CitationStatus) {
    setBanner(null);
    const res = await fetch("/api/admin/citations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: citationId, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ ok: false, text: data.error || "Update failed." });
      return;
    }
    router.refresh();
  }

  async function toggleEventLink(
    cit: EnrichedCitation,
    eventId: string,
    checked: boolean
  ) {
    const nextIds = checked
      ? Array.from(new Set([...cit.linked_event_ids, eventId]))
      : cit.linked_event_ids.filter((id) => id !== eventId);

    const res = await fetch("/api/admin/citations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cit.id, linked_event_ids: nextIds }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ ok: false, text: data.error || "Could not link event." });
      return;
    }
    router.refresh();
  }

  async function handleUploadEvidence(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeVaultCitation) return;
    setBusy(true);
    setBanner(null);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/admin/citations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          citation_id: activeVaultCitation.id,
          title: fd.get("title"),
          evidence_type: fd.get("evidence_type"),
          file_url: fd.get("file_url"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ ok: false, text: data.error || "Evidence upload failed." });
        return;
      }
      vaultDialogRef.current?.close();
      setBanner({
        ok: true,
        text: `Evidence attached to ${activeVaultCitation.criterion_code}!`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function triggerDeadlineSweep() {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/citations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RUN_DEADLINE_REMINDERS" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ ok: false, text: data.error || "Reminder sweep failed." });
        return;
      }
      const count = data.dispatched?.length ?? 0;
      setBanner({
        ok: true,
        text:
          count > 0
            ? `Dispatched ${count} deadline alert(s) (14d / 7d / 48h windows) and recorded in notification_log.`
            : "All upcoming 14d / 7d / 48h deadline alerts have already been dispatched (deduplicated).",
      });
    } finally {
      setBusy(false);
    }
  }

  function exportAllCsv() {
    const header =
      "criterion_code,quarter,category,title,owner_avenue,assigned_director,deadline,status,linked_events_count,total_attendance,evidence_urls\n";
    const rows = initialCitations
      .map((c) => {
        const totalAtt = c.linkedEvents.reduce(
          (acc, ev) => acc + ev.attendanceCount,
          0
        );
        const urls = c.evidenceItems.map((e) => e.file_url).join(" | ");
        return [
          c.criterion_code,
          c.quarter,
          `"${c.category}"`,
          `"${c.title}"`,
          `"${c.owner_avenue ?? ""}"`,
          `"${c.assignedDirectorName ?? ""}"`,
          c.deadline,
          c.status,
          c.linkedEvents.length,
          totalAtt,
          `"${urls}"`,
        ].join(",");
      })
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citadel-citations-${riYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportCriterionPdf(cit: EnrichedCitation) {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });

    // Branded Header (#1B1537 & #551323)
    doc.setFillColor(27, 21, 55);
    doc.rect(0, 0, 595, 92, "F");
    doc.setFillColor(85, 19, 35);
    doc.rect(0, 88, 595, 6, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("ROTARACT CLUB OF COLOMBO CITADEL", 40, 40);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `RI District 3220 Citation Dossier • RI Year ${cit.ri_year} (${cit.quarter})`,
      40,
      60
    );

    // Criterion Summary
    let y = 126;
    doc.setTextColor(27, 21, 55);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(`${cit.criterion_code} — ${cit.title}`, 40, y);

    y += 22;
    doc.setFontSize(10);
    doc.setTextColor(86, 77, 110);
    doc.text(
      `Category: ${cit.category}   |   Avenue: ${
        cit.owner_avenue ?? "General"
      }   |   Status: ${cit.status}`,
      40,
      y
    );

    y += 18;
    doc.text(
      `Assigned Director: ${
        cit.assignedDirectorName ?? "Unassigned"
      }   |   Deadline: ${cit.deadline}`,
      40,
      y
    );

    y += 24;
    doc.setTextColor(27, 21, 55);
    doc.setFont("helvetica", "normal");
    const splitDesc = doc.splitTextToSize(cit.description, 515);
    doc.text(splitDesc, 40, y);
    y += splitDesc.length * 14 + 20;

    // Linked Events & Attendance
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 18, 93);
    doc.setFontSize(12);
    doc.text("Linked Club Events & Verified Attendance", 40, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(27, 21, 55);
    if (cit.linkedEvents.length === 0) {
      doc.text("No events linked yet.", 40, y);
      y += 18;
    } else {
      for (const ev of cit.linkedEvents) {
        doc.text(
          `• ${ev.title} (${new Date(ev.start_time).toLocaleDateString(
            "en-GB"
          )}) — Verified Check-Ins: ${ev.attendanceCount}`,
          48,
          y
        );
        y += 16;
      }
    }

    y += 16;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(85, 19, 35);
    doc.setFontSize(12);
    doc.text("Evidence Vault Links", 40, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(27, 21, 55);
    if (cit.evidenceItems.length === 0) {
      doc.text("No evidence items uploaded yet.", 40, y);
    } else {
      for (const item of cit.evidenceItems) {
        doc.text(`• [${item.evidence_type}] ${item.title}`, 48, y);
        y += 13;
        doc.setTextColor(40, 18, 93);
        doc.text(`  ${item.file_url}`, 48, y);
        doc.setTextColor(27, 21, 55);
        y += 18;
      }
    }

    doc.save(`${cit.criterion_code}-dossier.pdf`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
            District 3220 & RI Citations Tracker ({riYear})
          </h1>
          <p className="text-sm text-[#564D6E]">
            Link completed avenue projects, upload evidence, dispatch 14d/7d/48h
            deadline alerts, and export District Secretary PDF dossiers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isExecRole(actor.role) && (
            <button
              type="button"
              disabled={busy}
              onClick={triggerDeadlineSweep}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#551323]/30 bg-white px-4 py-2 text-xs font-extrabold text-[#551323] hover:bg-[#FAF9FC]"
            >
              <BellRing className="h-4 w-4" aria-hidden="true" />
              Run Deadline Alerts (14d/7d/48h)
            </button>
          )}

          <button
            type="button"
            onClick={exportAllCsv}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#28125D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1B1537]"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export Matrix CSV
          </button>
        </div>
      </div>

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

      {/* Filters */}
      <search className="flex flex-wrap gap-4 rounded-2xl border border-[#DDD6EA] bg-white p-4">
        <div>
          <label
            htmlFor="cit-quarter"
            className="mb-1 block text-xs font-bold text-[#1B1537] uppercase"
          >
            Quarter
          </label>
          <select
            id="cit-quarter"
            value={quarterFilter}
            onChange={(e) => setQuarterFilter(e.target.value)}
            className="min-h-[40px]! rounded-xl border border-[#767676] px-3 py-1.5 text-xs font-bold"
          >
            <option value="ALL">All Quarters</option>
            <option value="Q1">Q1 (Jul–Sep)</option>
            <option value="Q2">Q2 (Oct–Dec)</option>
            <option value="Q3">Q3 (Jan–Mar)</option>
            <option value="Q4">Q4 (Apr–Jun)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="cit-avenue"
            className="mb-1 block text-xs font-bold text-[#1B1537] uppercase"
          >
            Owner Avenue
          </label>
          <select
            id="cit-avenue"
            value={avenueFilter}
            onChange={(e) => setAvenueFilter(e.target.value)}
            className="min-h-[40px]! rounded-xl border border-[#767676] px-3 py-1.5 text-xs font-bold"
          >
            <option value="ALL">All Avenues</option>
            {CLUB_AVENUES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </search>

      {/* Citation Cards */}
      <div className="space-y-5">
        {filtered.map((cit) => {
          const editable = canEditCitation(actor, cit);
          const verifyAllowed = canVerifyCitation(actor.role);

          return (
            <article
              key={cit.id}
              className="rounded-3xl border border-[#DDD6EA] bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#1B1537] px-2.5 py-1 font-mono text-xs font-black text-white">
                      {cit.criterion_code}
                    </span>
                    <span className="rounded-full bg-[#28125D]/10 px-3 py-1 text-xs font-bold text-[#28125D]">
                      {cit.quarter} • {cit.category}
                    </span>
                    {cit.owner_avenue && (
                      <span className="rounded-full bg-[#551323]/10 px-3 py-1 text-xs font-bold text-[#551323]">
                        {cit.owner_avenue}
                      </span>
                    )}
                    {cit.alertWindow !== "OK" && (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                        {cit.alertWindow === "OVERDUE"
                          ? "Overdue"
                          : `Alert Window: ${cit.alertWindow} (${cit.daysUntilDeadline}d left)`}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-xl font-extrabold text-[#1B1537]">
                    {cit.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#564D6E]">
                    {cit.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#564D6E]">
                    Assigned Director:{" "}
                    <strong className="text-[#1B1537]">
                      {cit.assignedDirectorName ?? "Unassigned"}
                    </strong>{" "}
                    • Deadline:{" "}
                    <strong className="text-[#551323]">{cit.deadline}</strong>
                  </p>
                </div>

                {/* Status & One-Click PDF Export */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label={`Status for ${cit.criterion_code}`}
                    disabled={!editable}
                    value={cit.status}
                    onChange={(e) =>
                      updateStatus(cit.id, e.target.value as CitationStatus)
                    }
                    className="min-h-[40px]! rounded-xl border border-[#767676] px-3 py-1.5 text-xs font-extrabold text-[#1B1537] disabled:bg-stone-100"
                  >
                    {CITATION_STATUSES.map((st) => (
                      <option
                        key={st}
                        value={st}
                        disabled={st === "VERIFIED" && !verifyAllowed}
                      >
                        {st.replace("_", " ")}
                        {st === "VERIFIED" && !verifyAllowed
                          ? " (Pres/Sec Only)"
                          : ""}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => exportCriterionPdf(cit)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#551323] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#6d192e]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export PDF Dossier
                  </button>
                </div>
              </div>

              {/* Linked Events & Evidence Vault Grid */}
              <div className="mt-6 grid gap-5 border-t border-[#DDD6EA] pt-5 lg:grid-cols-2">
                {/* Automated Event Linking */}
                <div className="rounded-2xl bg-[#FAF9FC] p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#1B1537] uppercase">
                    <Link2 className="h-4 w-4 text-[#28125D]" aria-hidden="true" />
                    Linked Club Events & Auto-Attached Attendance
                  </div>

                  {cit.linkedEvents.length > 0 && (
                    <ul role="list" className="mt-3 space-y-1.5 text-xs">
                      {cit.linkedEvents.map((ev) => (
                        <li
                          key={ev.id}
                          className="flex items-center justify-between rounded-lg border border-[#DDD6EA] bg-white px-3 py-2"
                        >
                          <span className="font-bold text-[#1B1537]">
                            {ev.title}
                          </span>
                          <span className="font-extrabold text-[#28125D]">
                            {ev.attendanceCount} Check-Ins
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {editable && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {events.map((ev) => {
                        const isLinked = cit.linked_event_ids.includes(ev.id);
                        const chkId = `link-${cit.id}-${ev.id}`;
                        return (
                          <div
                            key={ev.id}
                            className="flex items-center gap-1.5 rounded-lg border border-[#DDD6EA] bg-white px-2.5 py-1 text-[11px]"
                          >
                            <input
                              id={chkId}
                              type="checkbox"
                              checked={isLinked}
                              onChange={(e) =>
                                toggleEventLink(cit, ev.id, e.target.checked)
                              }
                            />
                            <label htmlFor={chkId} className="cursor-pointer">
                              {ev.title.slice(0, 32)}
                              {ev.title.length > 32 ? "…" : ""}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Evidence Vault */}
                <div className="rounded-2xl bg-[#FAF9FC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-extrabold text-[#1B1537] uppercase">
                      <FileText
                        className="h-4 w-4 text-[#551323]"
                        aria-hidden="true"
                      />
                      Evidence Vault ({cit.evidenceItems.length})
                    </span>

                    {editable && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveVaultCitation(cit);
                          vaultDialogRef.current?.showModal();
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#28125D] px-3 py-1 text-xs font-bold text-white hover:bg-[#1B1537]"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload Evidence
                      </button>
                    )}
                  </div>

                  {cit.evidenceItems.length === 0 ? (
                    <p className="mt-3 text-xs text-[#564D6E]">
                      No flyers, minutes, or attendance sheets uploaded yet.
                    </p>
                  ) : (
                    <ul role="list" className="mt-3 space-y-1.5 text-xs">
                      {cit.evidenceItems.map((evd) => (
                        <li
                          key={evd.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#DDD6EA] bg-white px-3 py-2"
                        >
                          <span className="font-semibold text-[#1B1537]">
                            [{evd.evidence_type}] {evd.title}
                          </span>
                          <a
                            href={evd.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 font-bold text-[#551323] hover:underline"
                          >
                            Open
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Evidence Upload Modal */}
      <dialog
        ref={vaultDialogRef}
        aria-labelledby="vault-modal-title"
        className="m-auto w-full max-w-lg rounded-2xl border border-[#DDD6EA] bg-white p-0 text-[#1B1537] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#DDD6EA] bg-[#1B1537] px-6 py-4 text-white">
          <div>
            <p className="text-xs font-bold text-rose-200 uppercase">
              Evidence Vault Upload
            </p>
            <h2 id="vault-modal-title" className="text-base font-black">
              {activeVaultCitation?.criterion_code} —{" "}
              {activeVaultCitation?.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => vaultDialogRef.current?.close()}
            aria-label="Close upload modal"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleUploadEvidence} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="evd-title"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Document / PR Evidence Title
            </label>
            <input
              id="evd-title"
              name="title"
              type="text"
              required
              placeholder="e.g. Signed Attendance Sheet & Press Release"
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="evd-type"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Evidence Type
            </label>
            <select
              id="evd-type"
              name="evidence_type"
              defaultValue="DOCUMENT"
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5 text-sm"
            >
              <option value="DOCUMENT">PDF Report / Document</option>
              <option value="ATTENDANCE_SHEET">Signed Attendance Sheet</option>
              <option value="PR_LINK">Public Relations / Media Link</option>
              <option value="IMAGE">Event Flyer / Photograph</option>
              <option value="MINUTES">Meeting Minutes</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="evd-url"
              className="mb-1 block text-xs font-bold uppercase"
            >
              Evidence File / Vault URL
            </label>
            <input
              id="evd-url"
              name="file_url"
              type="url"
              required
              defaultValue="https://rotaractcitadel.org/vault/2026-27/"
              className="w-full rounded-xl border border-[#767676] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => vaultDialogRef.current?.close()}
              className="min-h-[44px] rounded-xl border border-[#DDD6EA] px-4 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] rounded-xl bg-[#551323] px-5 text-xs font-extrabold text-white"
            >
              {busy ? "Uploading..." : "Attach to Vault"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
