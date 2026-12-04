import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { getAdminEventById, recordEventAttendance } from "@/lib/db";
import { verifyVenueQrPayload } from "@/lib/qr-crypto";
import { selfScanSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json(
      { error: "Sign in as a club member before scanning the venue QR." },
      { status: 401 }
    );
  }

  try {
    const json = await req.json();
    const parsed = selfScanSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid venue QR code." },
        { status: 400 }
      );
    }

    const verification = verifyVenueQrPayload(parsed.data.qr_payload, (eventId) => {
      const ev = getAdminEventById(eventId);
      return ev ? ev.checkin_secret : null;
    });

    if (!verification.valid || !verification.eventId) {
      return NextResponse.json(
        { error: verification.reason || "Invalid or expired venue QR." },
        { status: 400 }
      );
    }

    const event = getAdminEventById(verification.eventId);
    const result = recordEventAttendance({
      event_id: verification.eventId,
      member_id: member.id,
      check_in_method: "QR_EVENT_SCAN",
      checked_in_by: null,
    });

    return NextResponse.json({
      ok: true,
      eventTitle: event?.title ?? "Club Event",
      ...result,
    });
  } catch {
    return NextResponse.json(
      { error: "Self check-in could not be processed." },
      { status: 500 }
    );
  }
}
