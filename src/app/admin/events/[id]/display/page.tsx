"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Copy, ShieldCheck } from "lucide-react";

interface ProjectorData {
  event: {
    id: string;
    title: string;
    avenue: string;
    venue: string;
  };
  qrPayload: string;
  validUntilMs: number;
  attendanceCount: number;
  recentAttendees: Array<{
    id: string;
    displayName: string;
    badge: string;
    checked_in_at: string;
  }>;
}

export default function EventProjectorDisplayPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ProjectorData | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [copied, setCopied] = useState(false);

  const loadQr = useCallback(async () => {
    const res = await fetch(`/api/admin/events/${params.id}/venue-qr`);
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }, [params.id]);

  useEffect(() => {
    loadQr();
    const poll = setInterval(loadQr, 5000);
    return () => clearInterval(poll);
  }, [loadQr]);

  useEffect(() => {
    const tick = setInterval(() => {
      if (!data) return;
      const rem = Math.max(
        0,
        Math.ceil((data.validUntilMs - Date.now()) / 1000)
      );
      setSecondsLeft(rem);
      if (rem <= 1) {
        loadQr();
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [data, loadQr]);

  if (!data) {
    return (
      <div className="py-16 text-center text-sm text-[#564D6E]">
        Loading live rotating venue QR...
      </div>
    );
  }

  return (
    <div className="bg-citadel-hero rounded-3xl p-6 text-white shadow-2xl sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Events
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
          <ShieldCheck className="h-4 w-4 text-amber-300" aria-hidden="true" />
          HMAC-SHA256 Anti-Screenshot Rotation Active
        </span>
      </div>

      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col items-center rounded-3xl bg-white p-8 text-[#1B1537] shadow-2xl lg:col-span-5">
          <QRCodeSVG value={data.qrPayload} size={270} level="M" />
          <p className="mt-4 font-mono text-sm font-black text-[#551323]">
            Rotates in {secondsLeft}s
          </p>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(data.qrPayload);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DDD6EA] px-3 py-1.5 text-xs font-bold text-[#28125D] hover:bg-[#F2EFF8]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {copied ? "Copied Venue Payload!" : "Copy Payload to Test Self-Scan"}
          </button>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div>
            <span className="rounded-full bg-[#551323] px-3 py-1 text-xs font-bold">
              {data.event.avenue}
            </span>
            <h1 className="mt-3 text-3xl font-black sm:text-4xl">
              {data.event.title}
            </h1>
            <p className="mt-1 text-sm text-white/80">
              Open <strong>/my-pass</strong> on your phone and scan this screen
              to check in automatically.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold tracking-wider text-rose-200 uppercase">
                Live Check-In Feed
              </h2>
              <span className="text-2xl font-black">
                {data.attendanceCount} Checked In
              </span>
            </div>

            <ul role="list" className="mt-4 grid gap-2 sm:grid-cols-2">
              {data.recentAttendees.map((att) => (
                <li
                  key={att.id}
                  className="flex items-center justify-between rounded-xl bg-[#1B1537]/80 px-3.5 py-2 text-xs"
                >
                  <span className="font-bold">{att.displayName}</span>
                  <span className="rounded bg-white/15 px-2 py-0.5 text-[10px]">
                    {att.badge}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
