"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export function AdminSettingsClient({
  settings,
  canEditRetention,
  canEditGeneral,
}: {
  settings: SiteSettings;
  canEditRetention: boolean;
  canEditGeneral: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const fd = new FormData(e.currentTarget);

    const payload: Record<string, unknown> = {};
    if (canEditGeneral) {
      payload.ri_year = fd.get("ri_year");
      payload.ri_theme = fd.get("ri_theme");
      payload.sponsor_club = fd.get("sponsor_club");
      payload.hero_subtitle = fd.get("hero_subtitle");
    }
    if (canEditRetention) {
      payload.rejected_retention_months = Number(
        fd.get("rejected_retention_months")
      );
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ ok: false, text: data.error || "Failed to save settings." });
        return;
      }
      setStatus({
        ok: true,
        text: "Settings updated and written to the Governance Audit Log.",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      {status && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-bold ${
            status.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {status.ok && (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* RI Year & Annual Handover Settings */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md sm:p-8">
        <h2 className="font-heading text-lg font-bold text-white">
          RI Year Theme & Public Identity
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="set-ri-year"
              className="mb-1 block text-xs font-semibold tracking-wider text-white/75 uppercase"
            >
              Active RI Year
            </label>
            <input
              id="set-ri-year"
              name="ri_year"
              type="text"
              disabled={!canEditGeneral}
              defaultValue={settings.ri_year}
              className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white disabled:opacity-50"
            />
          </div>
          <div>
            <label
              htmlFor="set-ri-theme"
              className="mb-1 block text-xs font-semibold tracking-wider text-white/75 uppercase"
            >
              RI Theme Banner
            </label>
            <input
              id="set-ri-theme"
              name="ri_theme"
              type="text"
              disabled={!canEditGeneral}
              defaultValue={settings.ri_theme}
              className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="set-sponsor"
            className="mb-1 block text-xs font-semibold tracking-wider text-white/75 uppercase"
          >
            Sponsoring Rotary Club
          </label>
          <input
            id="set-sponsor"
            name="sponsor_club"
            type="text"
            disabled={!canEditGeneral}
            defaultValue={settings.sponsor_club}
            className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="set-hero"
            className="mb-1 block text-xs font-semibold tracking-wider text-white/75 uppercase"
          >
            Homepage Hero Tagline
          </label>
          <textarea
            id="set-hero"
            name="hero_subtitle"
            rows={3}
            disabled={!canEditGeneral}
            defaultValue={settings.hero_subtitle}
            className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 p-3.5 text-sm text-white disabled:opacity-50"
          />
        </div>
      </section>

      {/* Applicant PII Data Retention Policy (Restricted strictly to President, Secretary, Membership Director) */}
      <section className="space-y-4 rounded-3xl border border-[#551323]/60 bg-[#28125d]/45 p-6 backdrop-blur-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {canEditRetention ? (
              <ShieldCheck
                className="h-5 w-5 text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <Lock className="h-5 w-5 text-[#e06d88]" aria-hidden="true" />
            )}
            <h2 className="font-heading text-lg font-bold text-white">
              Applicant PII Data-Retention Policy (Sri Lanka PDPA)
            </h2>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              canEditRetention
                ? "bg-emerald-950/60 text-emerald-200 ring-1 ring-emerald-400/30"
                : "bg-[#551323] text-white"
            }`}
          >
            {canEditRetention
              ? "Authorized Role"
              : "Locked: President, Secretary & Membership Director Only"}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-white/70">
          Per club governance rules, only the <strong className="text-white">President</strong>,{" "}
          <strong className="text-white">Secretary</strong>, and{" "}
          <strong className="text-white">Membership Director</strong> may modify
          how long uninducted/closed applicant records (DOB, NIC, CVs) are
          retained before automated purge. Every change is recorded in the
          Governance Audit Log.
        </p>

        <div className="max-w-xs">
          <label
            htmlFor="set-retention"
            className="mb-1 block text-xs font-semibold tracking-wider text-white/75 uppercase"
          >
            Retention Window (Months)
          </label>
          <input
            id="set-retention"
            name="rejected_retention_months"
            type="number"
            min={1}
            max={36}
            disabled={!canEditRetention}
            defaultValue={settings.rejected_retention_months}
            className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          />
        </div>
      </section>

      {(canEditGeneral || canEditRetention) && (
        <button
          type="submit"
          disabled={saving}
          className="min-h-[48px] rounded-xl bg-[#551323] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e] disabled:opacity-60"
        >
          {saving ? "Saving Governance Settings..." : "Save Governance Settings"}
        </button>
      )}
    </form>
  );
}
