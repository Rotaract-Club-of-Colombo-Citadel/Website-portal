import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { rotateMemberQrToken } from "@/lib/db";
import { signMemberPassJwt } from "@/lib/qr-crypto";

export async function GET() {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { token, expiresAt } = await signMemberPassJwt({
    memberId: member.id,
    qrToken: member.qr_token,
    fullName: member.full_name,
    role: member.role,
  });

  return NextResponse.json({
    ok: true,
    passToken: token,
    expiresAt,
    member: {
      id: member.id,
      full_name: member.full_name,
      ri_id: member.ri_id,
      role: member.role,
      avenue: member.avenue,
    },
  });
}

export async function POST() {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const rotated = rotateMemberQrToken(member.id);
  if (!rotated) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  const { token, expiresAt } = await signMemberPassJwt({
    memberId: rotated.id,
    qrToken: rotated.qr_token,
    fullName: rotated.full_name,
    role: rotated.role,
  });

  return NextResponse.json({
    ok: true,
    passToken: token,
    expiresAt,
    message: "Pass secret rotated; all older screenshots/passes are now revoked.",
  });
}
