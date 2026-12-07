"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Camera,
  CheckCircle2,
  Copy,
  RefreshCw,
  ShieldAlert,
  Sun,
} from "lucide-react";
import type { Member } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/rbac";

interface AttendanceHistoryItem {
  id: string;
  eventTitle: string;
  eventType: string;
  avenue: string;
  method: string;
  checkedInAt: string;
}

export function MemberPassClient({
  member,
  initialToken,
  initialExpiresAt,
  history,
}: {
  member: Member;
  initialToken: string;
  initialExpiresAt: number;
  history: AttendanceHistoryItem[];
}) {
  const [passToken, setPassToken] = useState(initialToken);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [brightMode, setBrightMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rotating, setRotating] = useState(false);

  // Mode 2 Self Check-in state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [manualVenueCode, setManualVenueCode] = useState("");
  const [selfScanMsg, setSelfScanMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  const refreshPass = useCallback(async () => {
    const res = await fetch("/api/member/pass");
    if (res.ok) {
      const data = await res.json();
      setPassToken(data.passToken);
      setExpiresAt(data.expiresAt);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const rem = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 15) {
        refreshPass();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, refreshPass]);

  async function handleRotateSecret() {
    setRotating(true);
    try {
      const res = await fetch("/api/member/pass", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setPassToken(data.passToken);
        setExpiresAt(data.expiresAt);
      }
    } finally {
      setRotating(false);
    }
  }

  const submitVenueQr = useCallback(async (qrPayload: string) => {
    setSelfScanMsg(null);
    const res = await fetch("/api/attendance/self", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qr_payload: qrPayload.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSelfScanMsg({
        ok: false,
        text: data.error || "Invalid or expired venue QR code.",
      });
      return;
    }
    setSelfScanMsg({
      ok: true,
      text: data.duplicate
        ? `Already checked in for "${data.eventTitle}".`
        : `Checked in to "${data.eventTitle}"!`,
    });
  }, []);

  useEffect(() => {
    if (!cameraOpen) return;
    let active = true;
    const regionId = "member-venue-qr-reader";

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (!active) return;
      const html5Qr = new Html5Qrcode(regionId);
      scannerRef.current = html5Qr;
      html5Qr
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          async (decodedText) => {
            await html5Qr.stop().catch(() => {});
            setCameraOpen(false);
            submitVenueQr(decodedText);
          },
          () => {}
        )
        .catch(() => {
          setSelfScanMsg({
            ok: false,
            text: "Camera permission unavailable—paste the venue code below instead.",
          });
          setCameraOpen(false);
        });
    });

    return () => {
      active = false;
      scannerRef.current?.stop().catch(() => {});
    };
  }, [cameraOpen, submitVenueQr]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Mode 1 — Member Digital Pass Card */}
        <div className="lg:col-span-6">
          <div
            className={`rounded-3xl border p-6 shadow-xl transition sm:p-8 ${
              brightMode
                ? "border-[#1B1537] bg-white text-[#1B1537]"
                : "bg-citadel-panel border-white/15 text-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-xs font-extrabold tracking-widest uppercase ${
                    brightMode ? "text-[#551323]" : "text-rose-200"
                  }`}
                >
                  Rotaract Colombo Citadel • Digital Pass
                </p>
                <h1 className="mt-1 text-2xl font-black">{member.full_name}</h1>
                <p
                  className={`text-xs font-semibold ${
                    brightMode ? "text-[#28125D]" : "text-white/80"
                  }`}
                >
                  {ROLE_LABELS[member.role]}
                  {member.avenue ? ` • ${member.avenue}` : ""}
                  {member.ri_id ? ` • ${member.ri_id}` : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBrightMode((v) => !v)}
                aria-pressed={brightMode}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  brightMode
                    ? "bg-[#1B1537] text-white"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                {brightMode ? "Normal Theme" : "High Contrast"}
              </button>
            </div>

            {/* Crisp QR Surface */}
            <div className="mt-6 flex flex-col items-center rounded-2xl bg-white p-6 text-[#1B1537] shadow-inner">
              <QRCodeSVG
                value={passToken}
                size={224}
                level="M"
                includeMargin={false}
              />
              <p className="mt-3 font-mono text-xs font-bold text-[#28125D]">
                Auto-rotates in {mins}:{secs} (Signed JWT)
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={refreshPass}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#551323] px-4 py-2 text-xs font-bold text-white hover:bg-[#6d192e]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Refresh Token
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(passToken);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  brightMode
                    ? "border-[#DDD6EA] text-[#1B1537]"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copied ? "Copied!" : "Copy QR Payload"}
              </button>

              <button
                type="button"
                disabled={rotating}
                onClick={handleRotateSecret}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  brightMode
                    ? "border-red-300 text-red-700"
                    : "border-rose-300/40 text-rose-200 hover:bg-white/10"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {rotating ? "Revoking..." : "Revoke Old Passes"}
              </button>
            </div>
          </div>
        </div>

        {/* Mode 2 — Venue QR Self-Scan & Personal Attendance History */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-xl backdrop-blur-md">
            <h2 className="font-heading text-lg font-bold text-white">
              Mode 2 — Scan Venue Projector QR
            </h2>
            <p className="mt-1 text-xs text-white/65">
              At large General Meetings, scan the 60-second rotating QR code
              projected on screen (or paste its code) to check in instantly.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setCameraOpen((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#28125D] px-5 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-[#361a7a]"
              >
                <Camera className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                {cameraOpen ? "Stop Camera" : "Open Camera Scanner"}
              </button>
            </div>

            {cameraOpen && (
              <div
                id="member-venue-qr-reader"
                className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-[#140f2b]"
              />
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualVenueCode.trim()) submitVenueQr(manualVenueCode);
              }}
              className="mt-4 flex gap-2"
            >
              <label htmlFor="venue-code-input" className="visually-hidden">
                Venue QR Payload
              </label>
              <input
                id="venue-code-input"
                type="text"
                value={manualVenueCode}
                onChange={(e) => setManualVenueCode(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder="Or paste RACCC_VENUE:... payload"
                className="flex-1 rounded-xl border border-white/15 bg-[#140f2b]/80 px-3 py-2 font-mono text-xs text-white placeholder:text-white/40"
              />
              <button
                type="submit"
                className="min-h-[48px] rounded-full bg-[#551323] px-5 text-xs font-semibold text-white hover:bg-[#721a30]"
              >
                Check In
              </button>
            </form>

            {selfScanMsg && (
              <div
                role="status"
                className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                  selfScanMsg.ok
                    ? "border-emerald-400/30 bg-emerald-950/50 text-emerald-200"
                    : "border-rose-400/30 bg-[#551323]/60 text-rose-100"
                }`}
              >
                {selfScanMsg.ok && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{selfScanMsg.text}</span>
              </div>
            )}
          </div>

          {/* Personal Attendance Log */}
          <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-xl backdrop-blur-md">
            <h2 className="font-heading text-lg font-bold text-white">
              My Verified Attendance ({history.length})
            </h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-white/65">
                No attendance logs recorded yet for this RI year.
              </p>
            ) : (
              <ul role="list" className="mt-4 divide-y divide-white/10">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {item.eventTitle}
                      </p>
                      <p className="text-xs text-white/60">
                        {item.avenue} • {item.method.replace(/_/g, " ")}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#e06d88]">
                      {new Date(item.checkedInAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
