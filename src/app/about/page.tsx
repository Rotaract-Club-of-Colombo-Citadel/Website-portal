import type { Metadata } from "next";
import Image from "next/image";
import { getSiteSettings, listBoardTerms } from "@/lib/db";
import { PageHero } from "@/components/PageHero";
import {
  RevealMask,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";
import type { BoardTerm } from "@/lib/types";

export const metadata: Metadata = {
  title: "Our Story & Board",
};

export const dynamic = "force-dynamic";

const INVOCATION_LINES = [
  "Remember us always as thy children",
  "Oh Lord instil in us the true meaning of friendship",
  "That the difference of culture and creed should not matter",
  "At all times endow us with a desire to serve",
  "Remembering that we too often need help",
  "As and when the need for service arises",
  "Caring to make our badge of Rotaract",
  "A symbol of service to mankind",
];

function resolvePortraitPath(member: BoardTerm): string | null {
  if (member.photo_url) return member.photo_url;
  const title = member.title.toLowerCase();
  const avenue = (member.avenue ?? "").toLowerCase();

  if (title.includes("vice president")) return "/board/vice-president.png";
  if (title.includes("president")) return "/board/president.png";
  if (title.includes("assistant secretary")) return "/board/asst-sec.png";
  if (title.includes("secretary")) return "/board/secretary.png";
  if (title.includes("treasurer")) return "/board/treasurer.png";
  if (title.includes("sergeant")) return "/board/sergeant-at-arms.png";
  if (title.includes("editor")) return "/board/editor.png";
  if (title.includes("membership") || avenue.includes("club")) {
    return "/board/dir-club-ser.png";
  }
  if (title.includes("community") || avenue.includes("community")) {
    return "/board/dir-com-ser.png";
  }
  if (title.includes("international") || avenue.includes("international")) {
    return "/board/dir-int-ser.png";
  }
  if (
    title.includes("public relations") ||
    title.includes("professional") ||
    avenue.includes("public") ||
    avenue.includes("professional")
  ) {
    return "/board/dir-pr.png";
  }
  if (title.includes("sports") || avenue.includes("sports")) {
    return "/board/dir-sport-and-rec.png";
  }
  return null;
}

function BoardPortraitCard({ member }: { member: BoardTerm }) {
  const portrait = resolvePortraitPath(member);
  const initials = member.member_name
    .replace("Rtr. ", "")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <StaggerItem
      as="li"
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#28125d] via-[#22124d] to-[#17112e] shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#551323] hover:shadow-[0_16px_40px_rgba(85,19,35,0.3)]"
    >
      {/* Subtle #551323 radial glow behind portrait */}
      <div
        className="pointer-events-none absolute top-4 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full opacity-75 blur-2xl transition-opacity group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle, rgba(85,19,35,0.85) 0%, rgba(40,18,93,0.15) 68%, transparent 100%)",
        }}
      />

      {/* Transparent Cutout Portrait with Smooth Bottom Fade Mask */}
      <div className="relative flex h-72 w-full items-end justify-center overflow-hidden">
        {portrait ? (
          <Image
            src={portrait}
            alt={`${member.member_name} — ${member.title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="portrait-fade-mask origin-bottom scale-110 object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.15]"
          />
        ) : (
          <div className="mb-12 flex h-28 w-28 items-center justify-center rounded-full border border-white/20 bg-[#1b1537]/80 font-display text-3xl text-[#e06d88]">
            {initials}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="relative z-10 -mt-6 border-t border-white/10 bg-[#1b1537]/90 px-5 py-5 backdrop-blur-md">
        <span className="inline-block rounded-full bg-[#551323] px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-white">
          {member.title}
        </span>
        <h3 className="mt-2.5 font-heading text-lg font-bold text-white">
          {member.member_name}
        </h3>
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            className="mt-1 inline-block text-xs text-white/65 transition-colors hover:text-[#e06d88]"
          >
            {member.email}
          </a>
        )}
      </div>
    </StaggerItem>
  );
}

export default function AboutPage() {
  const settings = getSiteSettings();
  const currentBoard = listBoardTerms(settings.ri_year);
  const execCommittee = currentBoard.filter((b) => b.category === "EXEC");
  const directors = currentBoard.filter((b) => b.category === "DIRECTOR");
  const pastPresidents = listBoardTerms().filter(
    (b) => b.category === "PAST_PRESIDENT"
  );

  return (
    <div className="pb-24">
      <PageHero
        badge={`${settings.district_code} · Chartered ${new Date(
          settings.charter_date
        ).getFullYear()}`}
        title="Who We Are & Leadership"
        subtitle={`[PLACEHOLDER] Sponsored by the ${settings.sponsor_club}, the ${settings.club_name} unites driven young leaders across Colombo around Service Above Self.`}
      />

      {/* Rotaract Invocation */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <div className="mx-auto mb-3 h-0.5 w-10 bg-[#551323]" />
        <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
          Rotaract Invocation
        </p>
        <div className="mt-8 space-y-3 font-heading text-lg font-medium leading-relaxed text-white/85 sm:text-xl">
          {INVOCATION_LINES.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </section>

      {/* Club Overview */}
      <section className="mx-auto max-w-6xl px-6 py-8">
        <div className="rounded-3xl border border-white/10 bg-[#28125d]/35 p-8 backdrop-blur-md md:p-12">
          <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
            Introduction
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-wide uppercase text-white sm:text-4xl">
            {settings.club_name}
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/75 md:text-base">
            [PLACEHOLDER] Operating within {settings.district_code} (Sri Lanka &
            Maldives), Colombo Citadel empowers members to plan and lead
            real-world initiatives spanning rural STEM education, corporate
            career readiness, cross-border Twin-Club exchanges, and competitive
            district sports.
          </p>
        </div>
      </section>

      {/* Charter & Governance Snapshot */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="mb-3 h-0.5 w-10 bg-[#551323]" />
            <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#e06d88]">
              Governance & Heritage
            </p>
            <h2 className="mt-2 font-display text-3xl tracking-wide uppercase text-white sm:text-4xl">
              Club Charter Snapshot
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
              [PLACEHOLDER] Every Rotaract year, an elected Executive Committee
              and Board of Directors take the helm—managing budgets, mentoring
              new prospective intakes, and upholding Rotary International
              Citation standards.
            </p>
          </div>

          <aside className="rounded-3xl border border-white/10 bg-[#28125d]/40 p-7 backdrop-blur-md lg:col-span-6">
            <dl className="divide-y divide-white/10 text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-white/60">District</dt>
                <dd className="text-right font-semibold text-white">
                  {settings.district_code} (Sri Lanka & Maldives)
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-white/60">Sponsoring Rotary Club</dt>
                <dd className="text-right font-semibold text-white">
                  {settings.sponsor_club}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-white/60">Chartered</dt>
                <dd className="text-right font-semibold text-white">
                  {new Date(settings.charter_date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-white/60">RI Year & Theme</dt>
                <dd className="text-right font-semibold text-[#e06d88]">
                  {settings.ri_year} · {settings.ri_theme}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Executive Committee Directory */}
      <section id="board" className="mx-auto max-w-6xl px-6 pt-10">
        <div className="flex items-center gap-4">
          <RevealMask>
            <h2 className="font-display text-3xl tracking-wide uppercase text-white sm:text-4xl">
              Executive Committee
            </h2>
          </RevealMask>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <StaggerGroup
          as="ul"
          role="list"
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {execCommittee.map((member) => (
            <BoardPortraitCard key={member.id} member={member} />
          ))}
        </StaggerGroup>
      </section>

      {/* Board of Directors */}
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <div className="flex items-center gap-4">
          <RevealMask>
            <h2 className="font-display text-3xl tracking-wide uppercase text-white sm:text-4xl">
              Board of Directors
            </h2>
          </RevealMask>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <StaggerGroup
          as="ul"
          role="list"
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {directors.map((dir) => (
            <BoardPortraitCard key={dir.id} member={dir} />
          ))}
        </StaggerGroup>
      </section>

      {/* Past Presidents Archive */}
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <div className="flex items-center gap-4">
          <RevealMask>
            <h2 className="font-display text-2xl tracking-wide uppercase text-white sm:text-3xl">
              Past Presidents
            </h2>
          </RevealMask>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <StaggerGroup as="ul" role="list" className="mt-8 grid gap-4 sm:grid-cols-3">
          {pastPresidents.map((pp) => (
            <StaggerItem
              as="li"
              key={pp.id}
              className="rounded-2xl border border-white/10 bg-[#28125d]/40 p-6 backdrop-blur-md"
            >
              <span className="inline-block rounded-full bg-[#551323] px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-white">
                RI Year {pp.ri_year}
              </span>
              <p className="mt-3 font-heading text-lg font-bold text-white">
                {pp.member_name}
              </p>
              <p className="mt-1 text-xs text-white/65">{pp.title}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>
    </div>
  );
}
