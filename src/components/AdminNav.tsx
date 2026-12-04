"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Calendar,
  LayoutDashboard,
  QrCode,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import type { Member } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/rbac";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview & Analytics", icon: LayoutDashboard },
  { href: "/admin/pipeline", label: "Prospective CRM", icon: UserPlus },
  { href: "/admin/scan", label: "SAA QR Scanner", icon: QrCode },
  { href: "/admin/events", label: "Events & Projector QR", icon: Calendar },
  { href: "/admin/citations", label: "District Citations", icon: Award },
  { href: "/admin/members", label: "Members & Roles", icon: Users },
  { href: "/admin/settings", label: "Governance & Retention", icon: Settings },
];

export function AdminNav({ actor }: { actor: Member }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-[#DDD6EA] bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
              Executive Command Center
            </p>
            <p className="text-sm font-bold text-[#1B1537]">
              Signed in as {actor.full_name} ({ROLE_LABELS[actor.role]}
              {actor.avenue ? ` • ${actor.avenue}` : ""})
            </p>
          </div>
        </div>

        <nav aria-label="Admin sections" className="-mx-1 flex gap-1 overflow-x-auto pb-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? "bg-[#1B1537] text-white shadow-xs"
                    : "text-[#564D6E] hover:bg-[#F2EFF8] hover:text-[#1B1537]"
                }`}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
