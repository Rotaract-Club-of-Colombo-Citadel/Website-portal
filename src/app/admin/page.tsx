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
          <h1 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
            Club Health & Engagement Dashboard
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Live overview across membership onboarding, event attendance, and
            District 3220 citations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/scan"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#551323] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(85,19,35,0.45)] hover:bg-[#721a30]"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Launch SAA Check-In Desk
          </Link>
          <Link
            href="/admin/pipeline"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-[#28125D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#351979]"
          >
            <UserPlus className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
            Review Applicants ({pendingApplicants})
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 backdrop-blur-md">
          <dt className="flex items-center justify-between text-xs font-semibold tracking-wider text-white/65 uppercase">
            Active Portal Roster
            <Users className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 font-display text-3xl text-white">
            {analytics.length}
          </dd>
          <p className="mt-1 text-xs text-white/55">
            {inactiveCount} flagged with 0 check-ins
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 backdrop-blur-md">
          <dt className="flex items-center justify-between text-xs font-semibold tracking-wider text-white/65 uppercase">
            Open Prospective Pipeline
            <UserPlus className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 font-display text-3xl text-white">
            {pendingApplicants}
          </dd>
          <p className="mt-1 text-xs text-white/55">
            Across Applied, Interview & Orientation
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 backdrop-blur-md">
          <dt className="flex items-center justify-between text-xs font-semibold tracking-wider text-white/65 uppercase">
            Citations Verified / Uploaded
            <CheckCircle2
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
          </dt>
          <dd className="mt-2 font-display text-3xl text-white">
            {
              citations.filter(
                (c) =>
                  c.status === "VERIFIED" || c.status === "EVIDENCE_UPLOADED"
              ).length
            }{" "}
            / {citations.length}
          </dd>
          <p className="mt-1 text-xs text-white/55">
            {urgentCitations} approaching 14d/7d/48h deadline
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 backdrop-blur-md">
          <dt className="flex items-center justify-between text-xs font-semibold tracking-wider text-white/65 uppercase">
            Partner & Twin-Club Inbox
            <Award className="h-4 w-4 text-[#e06d88]" aria-hidden="true" />
          </dt>
          <dd className="mt-2 font-display text-3xl text-white">
            {inquiries.length}
          </dd>
          <p className="mt-1 text-xs text-white/55">
            Sponsorships & Twin-Club proposals
          </p>
        </div>
      </dl>

      {/* Member Engagement Analytics Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Member Engagement Analytics (General Meetings vs. Projects)
            </h2>
            <p className="text-xs text-white/60">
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
            <tbody className="divide-y divide-white/10">
              {analytics.map((row, idx) => (
                <tr key={row.member.id} className="hover:bg-white/5">
                  <th
                    scope="row"
                    className="px-4 py-3 font-bold text-white"
                  >
                    {row.member.full_name}
                  </th>
                  <td
                    data-label="Role & Avenue"
                    className="px-4 py-3 text-xs text-white/65"
                  >
                    {row.member.role} • {row.member.avenue ?? "General"}
                  </td>
                  <td
                    data-label="Meetings %"
                    className="px-4 py-3 font-semibold text-white"
                  >
                    {row.meetingPct}% ({row.meetingsAttended}/
                    {row.totalMeetings})
                  </td>
                  <td
                    data-label="Projects %"
                    className="px-4 py-3 font-semibold text-[#e06d88]"
                  >
                    {row.projectPct}% ({row.projectsAttended}/
                    {row.totalProjects})
                  </td>
                  <td
                    data-label="Total Events"
                    className="px-4 py-3 font-extrabold text-white"
                  >
                    {row.totalAttended}
                  </td>
                  <td data-label="Standing" className="px-4 py-3">
                    {row.inactiveFlag ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-950/50 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                        <AlertTriangle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Needs Follow-Up
                      </span>
                    ) : idx < 3 && row.totalAttended > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#551323] px-2.5 py-0.5 text-xs font-bold text-white">
                        <Award className="h-3.5 w-3.5 text-[#e06d88]" aria-hidden="true" />
                        Top Contributor
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-950/50 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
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
        <section className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md">
          <h2 className="font-heading text-base font-bold text-white">
            Partner & Twin-Club Inquiries ({inquiries.length})
          </h2>
          <ul role="list" className="mt-4 divide-y divide-white/10">
            {inquiries.map((inq) => (
              <li key={inq.id} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">
                    {inq.organization_name}
                  </span>
                  <span className="rounded-full bg-[#551323] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {inq.inquiry_type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/65">{inq.message}</p>
                <p className="mt-1 text-xs font-semibold text-[#e06d88]">
                  {inq.contact_name} • {inq.email}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-6 backdrop-blur-md">
          <h2 className="font-heading text-base font-bold text-white">
            Governance & Security Audit Log
          </h2>
          <ul role="list" className="mt-4 divide-y divide-white/10">
            {audits.map((a) => (
              <li key={a.id} className="py-3 text-xs">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{a.action}</span>
                  <span className="text-white/55">
                    {new Date(a.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
                <p className="mt-0.5 text-white/65">
                  Actor: <strong className="text-white">{a.actor_name}</strong> • Target:{" "}
                  <code className="text-[#e06d88]">{a.entity_type}</code>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
