"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, Sparkles } from "lucide-react";

const QUICK_ROLES = [
  {
    id: "mem-pres-01",
    label: "President (Full Exec + Retention + Citations Sign-off)",
    name: "Rtr. Venuja Wickramasena",
    badge: "PRESIDENT",
  },
  {
    id: "mem-sec-02",
    label: "Secretary (Exec + Citations Verification + Retention)",
    name: "Rtr. Malki Doranegoda",
    badge: "SECRETARY",
  },
  {
    id: "mem-memdir-04",
    label: "Membership Director (Prospective Kanban + Induction + Retention)",
    name: "Rtr. Inupama Wickramasena",
    badge: "MEMBERSHIP_DIRECTOR",
  },
  {
    id: "mem-saa-05",
    label: "Sergeant-at-Arms (Mobile QR Scanner + Attendance Desk)",
    name: "Rtr. Venuja Hansith",
    badge: "SAA",
  },
  {
    id: "mem-comdir-07",
    label: "Avenue Director — Community Service (Scoped Events & Citations)",
    name: "Rtr. Dahamsa Wijesinghe",
    badge: "DIRECTOR",
  },
  {
    id: "mem-gen-12",
    label: "General Member (Digital Pass `/my-pass` & Venue Self-Scan)",
    name: "Rtr. Ahamed Saif",
    badge: "MEMBER",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicResult, setMagicResult] = useState<{
    message: string;
    devMagicUrl?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleMagicSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMagicResult(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in request failed.");
        return;
      }
      setMagicResult(data);
    } catch {
      setError("Network error requesting magic link.");
    } finally {
      setLoading(false);
    }
  }

  async function quickSignIn(memberId: string, roleBadge: string) {
    setLoading(true);
    try {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoMemberId: memberId }),
      });
      router.push(roleBadge === "MEMBER" ? "/my-pass" : "/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Magic Link Login */}
        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 shadow-2xl backdrop-blur-md sm:p-8 lg:col-span-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#551323] text-white">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl tracking-wide uppercase text-white">
            Member & Board Sign-In
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Passwordless magic-link authentication restricted to active{" "}
            <strong className="text-white">Rotaract Club of Colombo Citadel</strong>{" "}
            members (no open public sign-up).
          </p>

          <form onSubmit={handleMagicSubmit} className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/30 bg-[#551323]/60 p-3 text-sm font-medium text-rose-100"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-white/80 uppercase"
              >
                Registered Club Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="president@rotaractcitadel.org"
                className="w-full rounded-xl border border-white/15 bg-[#140f2b]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] w-full rounded-full bg-[#551323] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(85,19,35,0.45)] transition hover:bg-[#721a30] disabled:opacity-60"
            >
              {loading ? "Generating Link..." : "Send Magic Sign-In Link"}
            </button>
          </form>

          {magicResult && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-white/15 bg-[#140f2b]/80 p-4 text-sm"
            >
              <p className="font-semibold text-white">
                {magicResult.message}
              </p>
              {magicResult.devMagicUrl && (
                <a
                  href={magicResult.devMagicUrl}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-full bg-[#28125D] px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-[#351979]"
                >
                  Open Instant Dev Magic Link →
                </a>
              )}
            </div>
          )}
        </div>

        {/* Interactive Local RBAC Role Launcher */}
        <div className="bg-citadel-panel rounded-2xl p-6 text-white shadow-lg sm:p-8 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Interactive RBAC Preview
          </div>
          <h2 className="mt-3 text-xl font-black">
            One-Click Role Sign-In (Local Testing)
          </h2>
          <p className="mt-1 text-xs text-white/80">
            Test role-scoped permissions across Executive Board, Membership
            Director, Avenue Directors, Sergeant-at-Arms, and General Members.
          </p>

          <div className="mt-5 space-y-2.5">
            {QUICK_ROLES.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={loading}
                onClick={() => quickSignIn(item.id, item.badge)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left transition hover:bg-white/20"
              >
                <div>
                  <span className="block text-xs font-extrabold text-rose-200">
                    {item.name}
                  </span>
                  <span className="block text-xs text-white/85">
                    {item.label}
                  </span>
                </div>
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
