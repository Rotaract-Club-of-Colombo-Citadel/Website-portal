"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  LogOut,
  Menu,
  QrCode,
  Shield,
  UserCheck,
  X,
} from "lucide-react";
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
  { href: "/about", label: "About & Board" },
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
    <>
      {/* Slim Preview Role Utility Strip */}
      <div className="relative z-40 border-b border-white/10 bg-[#1b1537]/95 px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white/75">
            <span className="inline-block h-2 w-2 rounded-full bg-[#e06d88] ring-2 ring-[#551323]/60" />
            <span className="font-heading text-[11px] font-bold tracking-wider uppercase text-white/85">
              RI District 3220
            </span>
            <span className="hidden text-white/35 sm:inline">•</span>
            <span className="hidden text-[11px] text-white/65 sm:inline">
              RI Year {riYear}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="quick-role-switcher"
              className="text-[11px] font-medium text-white/65"
            >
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
              className="min-h-[28px]! rounded-full border border-white/15 bg-[#28125d]/70 px-3 py-0.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:border-[#e06d88]/60"
            >
              <option value="" className="bg-[#1b1537] text-white">
                Public Visitor (Signed Out)
              </option>
              {demoAccounts.map((acc) => (
                <option
                  key={acc.id}
                  value={acc.id}
                  className="bg-[#1b1537] text-white"
                >
                  {ROLE_LABELS[acc.role]} — {acc.full_name}
                  {acc.avenue ? ` (${acc.avenue})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Floating Rounded Pill Navbar */}
      <header className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-4">
        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between gap-4 rounded-full border border-white/15 bg-[#1b1537]/85 px-4 py-2 shadow-[0_12px_40px_rgba(10,6,28,0.65)] backdrop-blur-xl md:px-6"
        >
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3 rounded-full"
          >
            <Image
              src="/logos/Club Logo White.png"
              alt="Rotaract Club of Colombo Citadel"
              width={160}
              height={48}
              className="h-40 w-auto object-contain md:h-11"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-6 lg:flex">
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
                    className={`relative py-1 text-sm font-medium transition-colors ${
                      isCurrent
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {isCurrent && (
                      <span className="absolute right-0 -bottom-1 left-0 h-0.5 rounded-full bg-[#e06d88]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right Portal / Auth Actions & Mobile Toggle */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              {currentMember ? (
                <>
                  <Link
                    href="/my-pass"
                    aria-current={pathname === "/my-pass" ? "page" : undefined}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#28125d]/70 px-4 py-2 text-xs font-semibold text-white transition-all hover:border-[#e06d88]/60 hover:bg-[#28125d]"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#e06d88]" aria-hidden="true" />
                    My Pass
                  </Link>
                  {canAccessAdmin(currentMember.role) && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#551323] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#721a30] hover:shadow-[0_0_20px_rgba(85,19,35,0.6)]"
                    >
                      <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    title="Sign out"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition-colors hover:border-[#551323] hover:bg-[#551323] hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/join/status"
                    className="rounded-full px-3 py-2 text-xs font-medium text-white/75 transition-colors hover:text-white"
                  >
                    Track Status
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#28125d]/60 px-4 py-2 text-xs font-semibold text-white transition-all hover:border-[#e06d88]/60 hover:bg-[#28125d]"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-[#e06d88]" aria-hidden="true" />
                    Portal Login
                  </Link>
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#551323] px-4 py-2 text-xs font-semibold tracking-wide text-white transition-all hover:bg-[#721a30] hover:shadow-[0_0_20px_rgba(85,19,35,0.6)]"
                  >
                    Join Us
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-menu"
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#28125d]/60 text-white lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-In Drawer */}
      {mobileOpen && (
        <div
          id="mobile-primary-menu"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            aria-label="Mobile Primary"
            className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between border-r border-white/10 bg-[#1b1537] p-6 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between">
                <Image
                  src="/logos/Club Logo White.png"
                  alt="RAC Citadel"
                  width={120}
                  height={36}
                  className="h-8 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#551323] text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <ul className="mt-8 space-y-2">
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
                        className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                          isCurrent
                            ? "bg-[#28125d] text-white"
                            : "text-white/80 hover:bg-[#28125d]/50 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/join/status"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm text-white/75 hover:bg-[#28125d]/50 hover:text-white"
                  >
                    Track Application Status
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-6">
              {currentMember ? (
                <>
                  <Link
                    href="/my-pass"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-[#28125d] py-3 text-sm font-semibold text-white"
                  >
                    <QrCode className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
                    My Digital Pass
                  </Link>
                  {canAccessAdmin(currentMember.role) && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#551323] py-3 text-sm font-semibold text-white"
                    >
                      <Shield className="h-4 w-4" aria-hidden="true" />
                      Executive Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-2.5 text-xs font-medium text-white/75"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/join"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#551323] py-3 text-sm font-semibold text-white"
                  >
                    Join RAC Citadel
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center rounded-full border border-white/20 py-2.5 text-xs font-medium text-white/80"
                  >
                    Member Portal Login
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
