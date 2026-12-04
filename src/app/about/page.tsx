import type { Metadata } from "next";
import { getSiteSettings, listBoardTerms } from "@/lib/db";

export const metadata: Metadata = {
  title: "Our Story & Board",
};

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const settings = getSiteSettings();
  const currentBoard = listBoardTerms(settings.ri_year);
  const execCommittee = currentBoard.filter((b) => b.category === "EXEC");
  const directors = currentBoard.filter((b) => b.category === "DIRECTOR");
  const pastPresidents = listBoardTerms().filter(
    (b) => b.category === "PAST_PRESIDENT"
  );

  return (
    <div>
      <section className="bg-citadel-hero py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-extrabold tracking-widest text-rose-200 uppercase">
            {settings.district_code} • Chartered{" "}
            {new Date(settings.charter_date).getFullYear()}
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Our Story & Club Leadership
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
            Sponsored by the {settings.sponsor_club}, the {settings.club_name}{" "}
            unites driven undergraduates and young professionals across Colombo
            around Rotary&apos;s enduring ideal of Service Above Self.
          </p>
        </div>
      </section>

      {/* Story & District Context */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-black text-[#1B1537] sm:text-3xl">
              A Community-Based Hub for Impact & Fellowship
            </h2>
            <p className="text-sm leading-relaxed text-[#564D6E] sm:text-base">
              Operating within Rotary International District 3220 (Sri Lanka &
              Maldives), Colombo Citadel empowers members to plan and lead
              real-world initiatives spanning rural STEM education, corporate
              career readiness, cross-border Twin-Club exchanges, and competitive
              district sports.
            </p>
            <p className="text-sm leading-relaxed text-[#564D6E] sm:text-base">
              Every Rotaract year, an elected Executive Committee and Board of
              Directors take the helm—managing budgets, mentoring new prospective
              intakes, and upholding Rotary International Citation standards.
            </p>
          </div>

          <aside className="rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs lg:col-span-5">
            <h3 className="text-sm font-extrabold tracking-wider text-[#551323] uppercase">
              Charter & Governance Snapshot
            </h3>
            <dl className="mt-4 divide-y divide-[#DDD6EA] text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#564D6E]">District</dt>
                <dd className="font-bold text-[#1B1537]">
                  {settings.district_code} (Sri Lanka & Maldives)
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#564D6E]">Sponsoring Rotary Club</dt>
                <dd className="font-bold text-[#1B1537]">
                  {settings.sponsor_club}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#564D6E]">Chartered</dt>
                <dd className="font-bold text-[#1B1537]">
                  {new Date(settings.charter_date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#564D6E]">Current RI Year & Theme</dt>
                <dd className="font-bold text-[#28125D]">
                  {settings.ri_year} • {settings.ri_theme}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Executive Board Directory */}
      <section
        id="board"
        className="border-t border-[#DDD6EA] bg-[#F2EFF8] py-16"
      >
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-extrabold tracking-widest text-[#551323] uppercase">
            RI Year {settings.ri_year}
          </p>
          <h2 className="mt-1 text-3xl font-black text-[#1B1537]">
            Executive Committee
          </h2>

          <ul
            role="list"
            className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
          >
            {execCommittee.map((member) => (
              <li
                key={member.id}
                className="rounded-2xl border border-[#DDD6EA] bg-white p-5 shadow-xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B1537] text-sm font-black text-white">
                  {member.member_name
                    .replace("Rtr. ", "")
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </div>
                <p className="mt-4 text-xs font-bold text-[#551323] uppercase">
                  {member.title}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#1B1537]">
                  {member.member_name}
                </p>
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="mt-2 inline-block text-xs text-[#28125D] hover:underline"
                  >
                    {member.email}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <h2 className="mt-14 text-2xl font-black text-[#1B1537]">
            Board of Avenue Directors ({settings.ri_year})
          </h2>

          <ul
            role="list"
            className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {directors.map((dir) => (
              <li
                key={dir.id}
                className="flex items-start gap-4 rounded-2xl border border-[#DDD6EA] bg-white p-5 shadow-xs"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#28125D] text-xs font-black text-white">
                  {dir.member_name
                    .replace("Rtr. ", "")
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#551323] uppercase">
                    {dir.title}
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-[#1B1537]">
                    {dir.member_name}
                  </p>
                  {dir.avenue && (
                    <span className="mt-1 inline-block rounded-full bg-[#F2EFF8] px-2.5 py-0.5 text-xs font-semibold text-[#28125D]">
                      {dir.avenue}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Past Presidents Archive */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-2xl font-black text-[#1B1537]">
          Past Presidents & Legacy Leadership
        </h2>
        <p className="mt-1 text-sm text-[#564D6E]">
          Preserved automatically across annual board handovers via{" "}
          <code>board_terms</code>.
        </p>
        <ul role="list" className="mt-6 grid gap-4 sm:grid-cols-3">
          {pastPresidents.map((pp) => (
            <li
              key={pp.id}
              className="rounded-xl border border-[#DDD6EA] bg-white p-5"
            >
              <span className="rounded bg-[#551323]/10 px-2.5 py-1 text-xs font-bold text-[#551323]">
                RI Year {pp.ri_year}
              </span>
              <p className="mt-3 text-base font-extrabold text-[#1B1537]">
                {pp.member_name}
              </p>
              <p className="text-xs text-[#564D6E]">{pp.title}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
