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
        <div className="rounded-3xl border border-[#DDD6EA] bg-white p-8 shadow-xs">
          <h1 className="text-2xl font-black text-[#1B1537]">
            Member Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-[#564D6E]">
            Sign in with your registered club email (or pick a role from the
            Preview Role selector in the header) to view your personal QR pass.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#551323] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#6d192e]"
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
