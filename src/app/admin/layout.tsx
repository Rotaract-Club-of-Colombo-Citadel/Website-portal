import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentMember } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";
import { AdminNav } from "@/components/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getCurrentMember();

  if (!actor || !canAccessAdmin(actor.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-8 text-center shadow-2xl backdrop-blur-md">
          <ShieldAlert
            className="mx-auto h-12 w-12 text-[#e06d88]"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-display text-2xl tracking-wide uppercase text-white">
            Executive / Board Role Required
          </h1>
          <p className="mt-2 text-sm text-white/70">
            {actor
              ? `You are signed in as ${actor.full_name} (${actor.role}). General members have access to /my-pass, while /admin is restricted to Executive Officers, Directors, and Sergeant-at-Arms.`
              : "Please sign in with an Executive Board, Avenue Director, Membership Director, or Sergeant-at-Arms account—or select a board role from the Preview Role bar at the top."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-[46px] items-center rounded-full bg-[#551323] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#721a30]"
            >
              Switch / Sign In as Board Officer
            </Link>
            {actor && (
              <Link
                href="/my-pass"
                className="inline-flex min-h-[46px] items-center rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Open My Pass
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75dvh] bg-[#1b1537]">
      <AdminNav actor={actor} />
      <div className="mx-auto max-w-7xl px-4 py-8">{children}</div>
    </div>
  );
}
