"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, QrCode, Shield, LogOut, UserCheck, X } from "lucide-react";
import type { Member } from "@/lib/types";
import { canAccessAdmin, ROLE_LABELS } from "@/lib/rbac";

interface DemoAccount {
  id: string;
  full_name: string;
  role: Member["role"];
  avenue: string | null;
}

interface SiteHeaderProps {
  currentMember: Member | null;
  demoAccounts: DemoAccount[];
  riYear: string;
}

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Our Story & Board" },
  { href: "/work", label: "Our Work" },
  { href: "/events", label: "Events" },
  { href: "/partner", label: "Partner" },
  { href: "/join", label: "Join Us" },
];

export function SiteHeader({
  currentMember,
  demoAccounts,
  riYear,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  async function handleDemoSwitch(memberId: string) {
    if (!memberId) return;
    setSwitching(true);
    try {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoMemberId: memberId }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  async function handleLogout() {
    setSwitching(true);
    try {
      await fetch("/api/auth/login", { method: "DELETE" });
      router.push("/");
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1B1537]/95 text-white backdrop-blur-md">
      {/* Top District & Role Switcher Utility Strip */}
      <div className="border-b border-white/10 bg-[#28125D]/70 px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white/85">
            <span className="inline-block h-2 w-2 rounded-full bg-[#551323] ring-2 ring-rose-300/50" />
            <span className="font-semibold tracking-wide">
              ROTARY INTERNATIONAL DISTRICT 3220
            </span>
            <span className="hidden text-white/50 sm:inline">•</span>
            <span className="hidden text-white/80 sm:inline">
              RI Year {riYear}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="quick-role-switcher" className="text-white/75">
              Preview Role:
            </label>
            <select
              id="quick-role-switcher"
              value={currentMember?.id ?? ""}
              disabled={switching}
              onChange={(e) => {
                const val = e.target.value;
                if (!val) handleLogout();
                else handleDemoSwitch(val);
              }}
              className="min-h-[30px]! rounded border border-white/20 bg-[#1B1537] px-2 py-0.5 text-xs text-white"
            >
              <option value="">Public Visitor (Signed Out)</option>
              {demoAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {ROLE_LABELS[acc.role]} — {acc.full_name}
                  {acc.avenue ? ` (${acc.avenue})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg py-1 focus-visible:outline-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#551323] to-[#28125D] font-black tracking-tight text-white ring-1 ring-white/25">
            RC
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-tight sm:text-base">
              Rotaract Colombo Citadel
            </span>
            <span className="block text-[11px] text-white/70">
              Service Above Self • Est. 2016
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            {PRIMARY_LINKS.map((item) => {
              const isCurrent =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    className="nav-link text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {currentMember ? (
            <>
              <Link
                href="/my-pass"
                aria-current={pathname === "/my-pass" ? "page" : undefined}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/20 bg-[#28125D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#341878]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                My Pass
              </Link>
              {canAccessAdmin(currentMember.role) && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#551323] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#6d192e]"
                >
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  Admin Panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-white/15 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/join/status"
                className="inline-flex min-h-[42px] items-center rounded-lg px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 hover:text-white"
              >
                Track Application
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#551323] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#6d192e]"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                Member Login
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 bg-[#28125D] px-3 py-2 text-sm font-semibold text-white lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {/* Collapsible Mobile Menu */}
      {mobileOpen && (
        <nav
          id="mobile-primary-menu"
          aria-label="Mobile Primary"
          className="border-t border-white/15 bg-[#1B1537] px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_LINKS.map((item) => {
              const isCurrent =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-lg px-3 font-medium text-white hover:bg-[#28125D]"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 border-t border-white/10 pt-2">
              <Link
                href="/join/status"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm text-white/85 hover:bg-[#28125D]"
              >
                Track Application Status
              </Link>
            </li>
            {currentMember ? (
              <>
                <li>
                  <Link
                    href="/my-pass"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#28125D] px-3 text-sm font-semibold text-white"
                  >
                    <QrCode className="h-4 w-4" aria-hidden="true" />
                    My Digital Pass
                  </Link>
                </li>
                {canAccessAdmin(currentMember.role) && (
                  <li className="mt-1">
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#551323] px-3 text-sm font-semibold text-white"
                    >
                      <Shield className="h-4 w-4" aria-hidden="true" />
                      Executive Admin Panel
                    </Link>
                  </li>
                )}
              </>
            ) : (
              <li className="mt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#551323] px-3 text-sm font-bold text-white"
                >
                  Member Login
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
