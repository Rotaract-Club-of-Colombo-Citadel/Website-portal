import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { updateMemberRecord } from "@/lib/db";
import { canManageMembers, canPromoteRoles } from "@/lib/rbac";
import type { ClubAvenue, MemberRole, MemberStatus } from "@/lib/types";

export async function PATCH(req: Request) {
  const actor = await getCurrentMember();
  if (!actor || !canManageMembers(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const json = await req.json();
    const memberId = typeof json.memberId === "string" ? json.memberId : "";
    if (!memberId) {
      return NextResponse.json({ error: "Missing memberId" }, { status: 400 });
    }

    if (json.role && !canPromoteRoles(actor.role)) {
      return NextResponse.json(
        {
          error:
            "Only President, Secretary, or Super Admin can promote or reassign executive roles.",
        },
        { status: 403 }
      );
    }

    const updated = updateMemberRecord(
      memberId,
      {
        role: json.role as MemberRole | undefined,
        avenue: json.avenue as ClubAvenue | null | undefined,
        status: json.status as MemberStatus | undefined,
        ri_id: json.ri_id,
      },
      actor
    );

    if (!updated) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, member: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update member." },
      { status: 500 }
    );
  }
}
