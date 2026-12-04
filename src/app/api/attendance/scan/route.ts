import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import {
  getAdminEventById,
  getMemberById,
  recordEventAttendance,
} from "@/lib/db";
import { verifyMemberPassJwt } from "@/lib/qr-crypto";
import { canScanAttendance } from "@/lib/rbac";
import { scanAttendanceSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const actor = await getCurrentMember();
  if (!actor || !canScanAttendance(actor.role)) {
    return NextResponse.json(
      { error: "Forbidden: SAA, Director, or Executive role required to scan." },
      { status: 403 }
    );
  }

  try {
    const json = await req.json();
    const parsed = scanAttendanceSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid scan payload." },
        { status: 400 }
      );
    }

    const event = getAdminEventById(parsed.data.event_id);
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (parsed.data.mode === "QR_MEMBER_PASS") {
      if (!parsed.data.qr_text) {
        return NextResponse.json(
          { error: "Missing QR token payload." },
          { status: 400 }
        );
      }

      const verified = await verifyMemberPassJwt(parsed.data.qr_text);
      if (!verified) {
        return NextResponse.json(
          {
            error:
              "Invalid or expired Member Pass QR (passes rotate every 5 minutes).",
          },
          { status: 400 }
        );
      }

      const targetMember = getMemberById(verified.memberId);
      if (!targetMember || targetMember.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Member is inactive or does not exist." },
          { status: 400 }
        );
      }

      if (targetMember.qr_token !== verified.qrToken) {
        return NextResponse.json(
          { error: "This pass has been revoked/rotated by the member." },
          { status: 400 }
        );
      }

      const result = recordEventAttendance({
        event_id: event.id,
        member_id: targetMember.id,
        check_in_method: "QR_MEMBER_PASS",
        checked_in_by: actor.id,
        idempotency_key: parsed.data.idempotency_key,
      });

      return NextResponse.json({ ok: true, ...result });
    }

    if (parsed.data.mode === "MANUAL_MEMBER" && parsed.data.member_id) {
      const result = recordEventAttendance({
        event_id: event.id,
        member_id: parsed.data.member_id,
        check_in_method: "MANUAL_ADMIN",
        checked_in_by: actor.id,
        idempotency_key: parsed.data.idempotency_key,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (
      parsed.data.mode === "MANUAL_PROSPECTIVE" &&
      parsed.data.prospective_id
    ) {
      const result = recordEventAttendance({
        event_id: event.id,
        prospective_id: parsed.data.prospective_id,
        check_in_method: "MANUAL_ADMIN",
        checked_in_by: actor.id,
        idempotency_key: parsed.data.idempotency_key,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (parsed.data.mode === "MANUAL_GUEST" && parsed.data.guest_name) {
      const result = recordEventAttendance({
        event_id: event.id,
        guest_name: parsed.data.guest_name,
        check_in_method: "MANUAL_ADMIN",
        checked_in_by: actor.id,
        idempotency_key: parsed.data.idempotency_key,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    return NextResponse.json(
      { error: "Incomplete check-in request." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Attendance check-in failed." },
      { status: 500 }
    );
  }
}
