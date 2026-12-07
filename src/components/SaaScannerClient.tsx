"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CloudOff,
  RefreshCw,
  Search,
  UserPlus,
  Wifi,
  XCircle,
} from "lucide-react";
import type { ClubEvent, Member } from "@/lib/types";
import type { ProspectiveWithEligibility } from "@/lib/db";
import {
  enqueueOfflineScan,
  listOfflineScans,
  removeOfflineScan,
  type QueuedCheckIn,
} from "@/lib/offline-queue";

function playBeep(success: boolean) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = success ? 880 : 240;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (success ? 0.14 : 0.28));
  } catch {
    // Audio optional
  }
}

export function SaaScannerClient({
  events,
  members,
  prospectives,
}: {
  events: ClubEvent[];
  members: Member[];
  prospectives: ProspectiveWithEligibility[];
}) {
  const defaultEvent =
    events.find((e) => e.event_type === "GENERAL_MEETING") ?? events[0];
  const [selectedEventId, setSelectedEventId] = useState(
    defaultEvent?.id ?? ""
  );
  const [cameraActive, setCameraActive] = useState(false);
  const [qrInput, setQrInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [guestName, setGuestName] = useState("");
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [queuedItems, setQueuedItems] = useState<QueuedCheckIn[]>([]);
  const [syncing, setSyncing] = useState(false);

  const [scanCard, setScanCard] = useState<{
    tone: "success" | "duplicate" | "queued" | "error";
    headline: string;
    detail: string;
  } | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  const refreshQueueCount = useCallback(async () => {
    const items = await listOfflineScans();
    setQueuedItems(items);
  }, []);

  useEffect(() => {
    refreshQueueCount();
  }, [refreshQueueCount]);

  const dispatchCheckIn = useCallback(
    async (payload: Omit<QueuedCheckIn, "idempotency_key" | "queued_at">) => {
      const idemKey = `scan-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      const isOffline = simulateOffline || !navigator.onLine;
      if (isOffline) {
        await enqueueOfflineScan({
          ...payload,
          idempotency_key: idemKey,
          queued_at: new Date().toISOString(),
        });
        await refreshQueueCount();
        playBeep(true);
        setScanCard({
          tone: "queued",
          headline: "Saved to Offline IndexedDB Queue",
          detail:
            "Check-in stored locally on device and will sync idempotently once venue Wi-Fi reconnects.",
        });
        return;
      }

      try {
        const res = await fetch("/api/attendance/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, idempotency_key: idemKey }),
        });
        const data = await res.json();
        if (!res.ok) {
          playBeep(false);
          setScanCard({
            tone: "error",
            headline: "Check-In Rejected",
            detail: data.error || "Invalid QR pass.",
          });
          return;
        }

        playBeep(true);
        setScanCard({
          tone: data.duplicate ? "duplicate" : "success",
          headline: data.duplicate
            ? `Already Checked In: ${data.subjectName}`
            : `Verified: ${data.subjectName}`,
          detail: data.subjectCategory,
        });
      } catch {
        // Network dropped mid-request -> fallback to IndexedDB queue
        await enqueueOfflineScan({
          ...payload,
          idempotency_key: idemKey,
          queued_at: new Date().toISOString(),
        });
        await refreshQueueCount();
        setScanCard({
          tone: "queued",
          headline: "Network Drop — Queued Offline",
          detail: "Saved safely to local IndexedDB queue.",
        });
      }
    },
    [refreshQueueCount, simulateOffline]
  );

  async function syncOfflineQueue() {
    if (simulateOffline) return;
    setSyncing(true);
    try {
      const pending = await listOfflineScans();
      for (const item of pending) {
        const res = await fetch("/api/attendance/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (res.ok || res.status === 400) {
          await removeOfflineScan(item.idempotency_key);
        }
      }
      await refreshQueueCount();
      setScanCard({
        tone: "success",
        headline: "Offline Queue Synced",
        detail: `${pending.length} queued check-in(s) reconciled without duplicates.`,
      });
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    if (!cameraActive) return;
    let mounted = true;
    const elId = "saa-camera-reader";

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (!mounted) return;
      const qr = new Html5Qrcode(elId);
      scannerRef.current = qr;
      qr.start(
        { facingMode: "environment" },
        { fps: 12, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          dispatchCheckIn({
            event_id: selectedEventId,
            mode: "QR_MEMBER_PASS",
            qr_text: decoded,
          });
        },
        () => {}
      ).catch(() => {
        setCameraActive(false);
        setScanCard({
          tone: "error",
          headline: "Camera Not Accessible",
          detail:
            "Grant browser camera permission or use Manual Search / Paste Token below.",
        });
      });
    });

    return () => {
      mounted = false;
      scannerRef.current?.stop().catch(() => {});
    };
  }, [cameraActive, dispatchCheckIn, selectedEventId]);

  const q = searchQuery.trim().toLowerCase();
  const filteredMembers = q
    ? members
        .filter(
          (m) =>
            m.status === "ACTIVE" &&
            (m.full_name.toLowerCase().includes(q) ||
              m.email.toLowerCase().includes(q))
        )
        .slice(0, 6)
    : members.filter((m) => m.status === "ACTIVE").slice(0, 5);

  const filteredProspectives = q
    ? prospectives
        .filter(
          (p) =>
            p.stage !== "APPROVED" &&
            (p.full_name.toLowerCase().includes(q) ||
              p.reference_code.toLowerCase().includes(q))
        )
        .slice(0, 5)
    : prospectives.filter((p) => p.stage !== "APPROVED").slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top Event Selector & Offline Sync Status */}
      <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 shadow-xl backdrop-blur-md sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label
              htmlFor="saa-event-select"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-[#e06d88] uppercase"
            >
              Active Check-In Event
            </label>
            <select
              id="saa-event-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm font-semibold text-white"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id} className="bg-[#1b1537] text-white">
                  {ev.title} ({ev.avenue})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-pressed={simulateOffline}
              onClick={() => setSimulateOffline((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                simulateOffline
                  ? "border-amber-400/50 bg-amber-950/60 text-amber-200"
                  : "border-white/15 bg-[#140f2b]/70 text-white"
              }`}
            >
              {simulateOffline ? (
                <CloudOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Wifi className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              )}
              {simulateOffline ? "Offline Mode (Simulated)" : "Online"}
            </button>

            {queuedItems.length > 0 && (
              <button
                type="button"
                disabled={syncing || simulateOffline}
                onClick={syncOfflineQueue}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#551323] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Sync Offline Queue ({queuedItems.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Feedback Confirmation Card */}
      {scanCard && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-2xl border p-5 backdrop-blur-md ${
            scanCard.tone === "success"
              ? "border-emerald-400/30 bg-emerald-950/50 text-emerald-100"
              : scanCard.tone === "duplicate"
              ? "border-amber-400/30 bg-amber-950/50 text-amber-100"
              : scanCard.tone === "queued"
              ? "border-white/20 bg-[#28125d]/70 text-white"
              : "border-rose-400/30 bg-[#551323]/60 text-rose-100"
          }`}
        >
          {scanCard.tone === "error" ? (
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-300" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
          )}
          <div>
            <p className="text-base font-bold">{scanCard.headline}</p>
            <p className="text-xs font-medium opacity-85">{scanCard.detail}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Mode 1 Camera & Token Scanner */}
        <div className="space-y-4 rounded-3xl border border-[#DDD6EA] bg-[#1B1537] p-6 text-white lg:col-span-5">
          <h2 className="text-lg font-black">Mode 1 — Scan Member QR Pass</h2>
          <p className="text-xs text-white/80">
            Point smartphone camera at a member&apos;s <code>/my-pass</code> QR
            or paste a copied pass token below.
          </p>

          <button
            type="button"
            onClick={() => setCameraActive((v) => !v)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#551323] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            {cameraActive ? "Stop Camera Scanner" : "Start Camera Scanner"}
          </button>

          {cameraActive && (
            <div
              id="saa-camera-reader"
              className="overflow-hidden rounded-2xl bg-black"
            />
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!qrInput.trim()) return;
              dispatchCheckIn({
                event_id: selectedEventId,
                mode: "QR_MEMBER_PASS",
                qr_text: qrInput.trim(),
              });
              setQrInput("");
            }}
            className="space-y-2 border-t border-white/15 pt-4"
          >
            <label htmlFor="paste-pass-jwt" className="block text-xs font-bold text-rose-200">
              Verify Copied Member QR Payload
            </label>
            <div className="flex gap-2">
              <input
                id="paste-pass-jwt"
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder="RACCC_PASS:eyJhbGci..."
                className="flex-1 rounded-xl border border-white/25 bg-white/10 px-3 py-2 font-mono text-xs text-white placeholder:text-white/45"
              />
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-[#28125D] px-4 text-xs font-extrabold text-white hover:bg-[#37197d]"
              >
                Verify
              </button>
            </div>
          </form>
        </div>

        {/* Manual Fallback: Members, Prospective Applicants & Walk-In Guests */}
        <div className="space-y-5 rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md lg:col-span-7">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Manual Search & Prospective Guest Check-In
            </h2>
            <p className="text-xs text-white/65">
              Instant fallback for dead phone batteries or prospective members
              building their Orientation Eligibility Score.
            </p>
          </div>

          <search>
            <label htmlFor="saa-name-search" className="visually-hidden">
              Search member or prospective name
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/50"
                aria-hidden="true"
              />
              <input
                id="saa-name-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search member name, email, or RACC-XXXX code..."
                className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-white/40"
              />
            </div>
          </search>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#e06d88] uppercase">
                Active Members
              </h3>
              <ul role="list" className="mt-2 space-y-2">
                {filteredMembers.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#140f2b]/65 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{m.full_name}</p>
                      <p className="text-[11px] text-white/55">{m.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        dispatchCheckIn({
                          event_id: selectedEventId,
                          mode: "MANUAL_MEMBER",
                          member_id: m.id,
                        })
                      }
                      className="min-h-[34px] rounded-full bg-[#28125D] px-3 py-1 font-semibold text-white ring-1 ring-white/15 hover:bg-[#37197d]"
                    >
                      Check In
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#e06d88] uppercase">
                Prospective Applicants (+1 Score)
              </h3>
              <ul role="list" className="mt-2 space-y-2">
                {filteredProspectives.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#140f2b]/65 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{p.full_name}</p>
                      <p className="text-[11px] text-white/55">
                        {p.reference_code} • Score: {p.orientationScore}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        dispatchCheckIn({
                          event_id: selectedEventId,
                          mode: "MANUAL_PROSPECTIVE",
                          prospective_id: p.id,
                        })
                      }
                      className="min-h-[34px] rounded-full bg-[#551323] px-3 py-1 font-semibold text-white hover:bg-[#721a30]"
                    >
                      Check In
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Walk-In Guest */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!guestName.trim()) return;
              dispatchCheckIn({
                event_id: selectedEventId,
                mode: "MANUAL_GUEST",
                guest_name: guestName.trim(),
              });
              setGuestName("");
            }}
            className="flex flex-wrap gap-2 border-t border-white/10 pt-4"
          >
            <label htmlFor="walkin-guest" className="visually-hidden">
              Walk-in Guest Name
            </label>
            <input
              id="walkin-guest"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Walk-in Guest / Visiting Rotaractor Name..."
              className="min-w-[200px] flex-1 rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2 text-sm text-white placeholder:text-white/40"
            />
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-white/25 bg-[#28125D]/60 px-5 text-xs font-semibold text-white hover:bg-[#28125D]"
            >
              <UserPlus className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
              Log Guest
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
