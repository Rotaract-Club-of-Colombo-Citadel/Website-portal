"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Search } from "lucide-react";
import {
  CLUB_AVENUES,
  type ClubAvenue,
  type Member,
  type MemberRole,
  type MemberStatus,
} from "@/lib/types";
import { ROLE_LABELS } from "@/lib/rbac";

const ALL_ROLES: MemberRole[] = [
  "MEMBER",
  "SAA",
  "DIRECTOR",
  "MEMBERSHIP_DIRECTOR",
  "TREASURER",
  "SECRETARY",
  "VP",
  "PRESIDENT",
  "SUPER_ADMIN",
];

export function AdminMembersClient({
  initialMembers,
  canEditMembers,
  canPromote,
}: {
  initialMembers: Member[];
  canEditMembers: boolean;
  canPromote: boolean;
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = members.filter((m) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.full_name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.avenue ?? "").toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q)
    );
  });

  async function patchMember(
    memberId: string,
    patch: {
      role?: MemberRole;
      avenue?: ClubAvenue | null;
      status?: MemberStatus;
    }
  ) {
    setMsg(null);
    const res = await fetch("/api/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Update failed.");
      return;
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? data.member : m))
    );
    router.refresh();
  }

  function exportCsv() {
    const header = "full_name,email,phone,role,avenue,ri_id,status,joined_at\n";
    const rows = members
      .map((m) =>
        [
          `"${m.full_name}"`,
          m.email,
          `"${m.phone}"`,
          m.role,
          `"${m.avenue ?? ""}"`,
          m.ri_id ?? "",
          m.status,
          m.joined_at,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "citadel-members-roster.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
            Club Member Roster & RBAC Promotions
          </h1>
          <p className="text-sm text-[#564D6E]">
            Manage active Rotaractors, Avenue assignments, and Executive roles.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#28125D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1B1537]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export Roster CSV
        </button>
      </div>

      {msg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-800"
        >
          {msg}
        </div>
      )}

      <search>
        <label htmlFor="member-roster-search" className="visually-hidden">
          Search club members
        </label>
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#564D6E]"
            aria-hidden="true"
          />
          <input
            id="member-roster-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, email, role, or avenue..."
            className="w-full rounded-xl border border-[#767676] bg-white py-2.5 pr-4 pl-10 text-sm"
          />
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="roster-table-caption"
        className="table-wrapper"
      >
        <table className="responsive-stack-table text-left text-sm">
          <caption id="roster-table-caption" className="visually-hidden">
            Rotaract Club of Colombo Citadel member directory
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-4 py-3 font-bold">
                Member
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                RI ID
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                Role
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                Avenue
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD6EA]">
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-[#FAF9FC]">
                <th scope="row" className="px-4 py-3">
                  <span className="block font-bold text-[#1B1537]">
                    {m.full_name}
                  </span>
                  <span className="block text-xs font-normal text-[#564D6E]">
                    {m.email}
                  </span>
                </th>
                <td
                  data-label="RI ID"
                  className="px-4 py-3 font-mono text-xs text-[#564D6E]"
                >
                  {m.ri_id || "—"}
                </td>
                <td data-label="Role" className="px-4 py-3">
                  {canPromote ? (
                    <select
                      aria-label={`Role for ${m.full_name}`}
                      value={m.role}
                      onChange={(e) =>
                        patchMember(m.id, {
                          role: e.target.value as MemberRole,
                        })
                      }
                      className="min-h-[36px]! rounded-lg border border-[#DDD6EA] px-2.5 py-1 text-xs font-bold"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs font-bold text-[#28125D]">
                      {ROLE_LABELS[m.role]}
                    </span>
                  )}
                </td>
                <td data-label="Avenue" className="px-4 py-3">
                  {canEditMembers ? (
                    <select
                      aria-label={`Avenue for ${m.full_name}`}
                      value={m.avenue ?? ""}
                      onChange={(e) =>
                        patchMember(m.id, {
                          avenue: (e.target.value || null) as ClubAvenue | null,
                        })
                      }
                      className="min-h-[36px]! rounded-lg border border-[#DDD6EA] px-2.5 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {CLUB_AVENUES.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-[#564D6E]">
                      {m.avenue ?? "—"}
                    </span>
                  )}
                </td>
                <td data-label="Status" className="px-4 py-3">
                  {canEditMembers ? (
                    <select
                      aria-label={`Status for ${m.full_name}`}
                      value={m.status}
                      onChange={(e) =>
                        patchMember(m.id, {
                          status: e.target.value as MemberStatus,
                        })
                      }
                      className="min-h-[36px]! rounded-lg border border-[#DDD6EA] px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="ALUMNI">ALUMNI</option>
                    </select>
                  ) : (
                    <span className="text-xs font-bold">{m.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
