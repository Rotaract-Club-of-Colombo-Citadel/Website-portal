import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import {
  getAdminEventById,
  listEventAttendanceDetailed,
} from "@/lib/db";
import { generateVenueQrPayload } from "@/lib/qr-crypto";
import { canScanAttendance } from "@/lib/rbac";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentMember();
  if (!actor || !canScanAttendance(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const event = getAdminEventById(id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const qr = generateVenueQrPayload(event.id, event.checkin_secret);
  const logs = listEventAttendanceDetailed(event.id);

  return NextResponse.json({
    ok: true,
    event: {
      id: event.id,
      title: event.title,
      avenue: event.avenue,
      venue: event.venue,
      start_time: event.start_time,
    },
    qrPayload: qr.qrPayload,
    validUntilMs: qr.validUntilMs,
    attendanceCount: logs.length,
    recentAttendees: logs.slice(0, 12),
  });
}
