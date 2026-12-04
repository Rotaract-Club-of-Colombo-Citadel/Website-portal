import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  QrCode,
  UserPlus,
  Users,
} from "lucide-react";
import {
  getMemberEngagementAnalytics,
  listAuditLog,
  listEnrichedCitations,
  listPartnerInquiries,
  listProspectiveApplications,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  const analytics = getMemberEngagementAnalytics();
  const prospectives = listProspectiveApplications();
  const citations = listEnrichedCitations();
  const inquiries = listPartnerInquiries();
  const audits = listAuditLog(8);

  const pendingApplicants = prospectives.filter(
    (p) => p.stage !== "APPROVED" && p.stage !== "REJECTED"
  ).length;
  const urgentCitations = citations.filter(
    (c) => c.alertWindow !== "OK"
  ).length;
  const inactiveCount = analytics.filter((a) => a.inactiveFlag).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
            Club Health & Engagement Dashboard
          </h1>
          <p className="text-sm text-[#564D6E]">
            Live overview across membership onboarding, event attendance, and
            District 3220 citations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/scan"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#551323] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#6d192e]"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Launch SAA Check-In Desk
          </Link>
          <Link
            href="/admin/pipeline"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#28125D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1B1537]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Review Applicants ({pendingApplicants})
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DDD6EA] bg-white p-5">
          <dt className="flex items-center justify-between text-xs font-bold text-[#564D6E] uppercase">
            Active Portal Roster
            <Users className="h-4 w-4 text-[#28125D]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 text-3xl font-black text-[#1B1537]">
            {analytics.length}
          </dd>
          <p className="mt-1 text-xs text-[#564D6E]">
            {inactiveCount} flagged with 0 check-ins
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDD6EA] bg-white p-5">
          <dt className="flex items-center justify-between text-xs font-bold text-[#564D6E] uppercase">
            Open Prospective Pipeline
            <UserPlus className="h-4 w-4 text-[#551323]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 text-3xl font-black text-[#1B1537]">
            {pendingApplicants}
          </dd>
          <p className="mt-1 text-xs text-[#564D6E]">
            Across Applied, Interview & Orientation
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDD6EA] bg-white p-5">
          <dt className="flex items-center justify-between text-xs font-bold text-[#564D6E] uppercase">
            Citations Verified / Uploaded
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </dt>
          <dd className="mt-2 text-3xl font-black text-[#1B1537]">
            {
              citations.filter(
                (c) =>
                  c.status === "VERIFIED" || c.status === "EVIDENCE_UPLOADED"
              ).length
            }{" "}
            / {citations.length}
          </dd>
          <p className="mt-1 text-xs text-[#564D6E]">
            {urgentCitations} approaching 14d/7d/48h deadline
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDD6EA] bg-white p-5">
          <dt className="flex items-center justify-between text-xs font-bold text-[#564D6E] uppercase">
            Partner & Twin-Club Inbox
            <Award className="h-4 w-4 text-[#28125D]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 text-3xl font-black text-[#1B1537]">
            {inquiries.length}
          </dd>
          <p className="mt-1 text-xs text-[#564D6E]">
            Sponsorships & Twin-Club proposals
          </p>
        </div>
      </dl>

      {/* Member Engagement Analytics Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#1B1537]">
              Member Engagement Analytics (General Meetings vs. Projects)
            </h2>
            <p className="text-xs text-[#564D6E]">
              Identifies top quarterly contributors and flags inactive members
              early.
            </p>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="engagement-caption"
          className="table-wrapper"
        >
          <table className="responsive-stack-table text-left text-sm">
            <caption id="engagement-caption" className="visually-hidden">
              Member attendance analytics across general meetings and projects
            </caption>
            <thead>
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">
                  Member
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Role & Avenue
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Meetings %
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Projects %
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Total Events
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Standing
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD6EA]">
              {analytics.map((row, idx) => (
                <tr key={row.member.id} className="hover:bg-[#FAF9FC]">
                  <th
                    scope="row"
                    className="px-4 py-3 font-bold text-[#1B1537]"
                  >
                    {row.member.full_name}
                  </th>
                  <td
                    data-label="Role & Avenue"
                    className="px-4 py-3 text-xs text-[#564D6E]"
                  >
                    {row.member.role} • {row.member.avenue ?? "General"}
                  </td>
                  <td
                    data-label="Meetings %"
                    className="px-4 py-3 font-semibold text-[#1B1537]"
                  >
                    {row.meetingPct}% ({row.meetingsAttended}/
                    {row.totalMeetings})
                  </td>
                  <td
                    data-label="Projects %"
                    className="px-4 py-3 font-semibold text-[#28125D]"
                  >
                    {row.projectPct}% ({row.projectsAttended}/
                    {row.totalProjects})
                  </td>
                  <td
                    data-label="Total Events"
                    className="px-4 py-3 font-extrabold text-[#1B1537]"
                  >
                    {row.totalAttended}
                  </td>
                  <td data-label="Standing" className="px-4 py-3">
                    {row.inactiveFlag ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                        <AlertTriangle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Needs Follow-Up
                      </span>
                    ) : idx < 3 && row.totalAttended > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#28125D]/15 px-2.5 py-0.5 text-xs font-bold text-[#28125D]">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        Top Contributor
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Partner Inquiries & Recent Audit Trail */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#DDD6EA] bg-white p-6">
          <h2 className="text-base font-black text-[#1B1537]">
            Partner & Twin-Club Inquiries ({inquiries.length})
          </h2>
          <ul role="list" className="mt-4 divide-y divide-[#DDD6EA]">
            {inquiries.map((inq) => (
              <li key={inq.id} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1B1537]">
                    {inq.organization_name}
                  </span>
                  <span className="rounded bg-[#551323]/10 px-2 py-0.5 text-[11px] font-bold text-[#551323]">
                    {inq.inquiry_type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#564D6E]">{inq.message}</p>
                <p className="mt-1 text-xs font-semibold text-[#28125D]">
                  {inq.contact_name} • {inq.email}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#DDD6EA] bg-white p-6">
          <h2 className="text-base font-black text-[#1B1537]">
            Governance & Security Audit Log
          </h2>
          <ul role="list" className="mt-4 divide-y divide-[#DDD6EA]">
            {audits.map((a) => (
              <li key={a.id} className="py-3 text-xs">
                <div className="flex items-center justify-between font-bold text-[#1B1537]">
                  <span>{a.action}</span>
                  <span className="text-[#564D6E]">
                    {new Date(a.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
                <p className="mt-0.5 text-[#564D6E]">
                  Actor: <strong>{a.actor_name}</strong> • Target:{" "}
                  <code>{a.entity_type}</code>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
