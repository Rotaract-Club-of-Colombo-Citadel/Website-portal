import Link from "next/link";
import { getCurrentMember } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { signMemberPassJwt } from "@/lib/qr-crypto";
import { MemberPassClient } from "@/components/MemberPassClient";

export const dynamic = "force-dynamic";

export default async function MyPassPage() {
  const member = await getCurrentMember();

  if (!member) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-8 shadow-2xl backdrop-blur-md">
          <h1 className="font-display text-2xl tracking-wide uppercase text-white">
            Member Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Sign in with your registered club email (or pick a role from the
            Preview Role selector in the header) to view your personal QR pass.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#551323] px-7 py-3 text-sm font-semibold text-white hover:bg-[#721a30]"
          >
            Go to Member Login
          </Link>
        </div>
      </div>
    );
  }

  const { token, expiresAt } = await signMemberPassJwt({
    memberId: member.id,
    qrToken: member.qr_token,
    fullName: member.full_name,
    role: member.role,
  });

  const db = readDb();
  const history = db.event_attendance
    .filter((a) => a.member_id === member.id)
    .map((a) => {
      const ev = db.events.find((e) => e.id === a.event_id);
      return {
        id: a.id,
        eventTitle: ev?.title ?? "Club Event",
        eventType: ev?.event_type ?? "PROJECT",
        avenue: ev?.avenue ?? "Club Service",
        method: a.check_in_method,
        checkedInAt: a.checked_in_at,
      };
    });

  return (
    <MemberPassClient
      member={member}
      initialToken={token}
      initialExpiresAt={expiresAt}
      history={history}
    />
  );
}
