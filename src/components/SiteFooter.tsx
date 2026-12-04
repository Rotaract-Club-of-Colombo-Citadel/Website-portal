import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-white/10 bg-[#1B1537] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#551323] to-[#28125D] font-black text-white ring-1 ring-white/25">
              RC
            </div>
            <div>
              <p className="text-lg font-extrabold">{settings.club_name}</p>
              <p className="text-xs text-white/75">
                Sponsored by {settings.sponsor_club} • {settings.district_code}
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80">
            {settings.hero_subtitle}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
            {settings.social_links.instagram && (
              <a
                href={settings.social_links.instagram}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 bg-[#28125D] px-3.5 py-1.5 hover:bg-[#551323]"
              >
                Instagram
              </a>
            )}
            {settings.social_links.facebook && (
              <a
                href={settings.social_links.facebook}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 bg-[#28125D] px-3.5 py-1.5 hover:bg-[#551323]"
              >
                Facebook
              </a>
            )}
            {settings.social_links.linkedin && (
              <a
                href={settings.social_links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 bg-[#28125D] px-3.5 py-1.5 hover:bg-[#551323]"
              >
                LinkedIn
              </a>
            )}
            {settings.social_links.tiktok && (
              <a
                href={settings.social_links.tiktok}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 bg-[#28125D] px-3.5 py-1.5 hover:bg-[#551323]"
              >
                TikTok
              </a>
            )}
            {settings.social_links.youtube && (
              <a
                href={settings.social_links.youtube}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/20 bg-[#28125D] px-3.5 py-1.5 hover:bg-[#551323]"
              >
                YouTube
              </a>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-wider text-rose-200 uppercase">
            Explore Citadel
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>
              <Link href="/about" className="hover:text-white hover:underline">
                Our Story & Leadership
              </Link>
            </li>
            <li>
              <Link href="/work" className="hover:text-white hover:underline">
                Avenues & Flagship Work
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-white hover:underline">
                Meetings & Event Calendar
              </Link>
            </li>
            <li>
              <Link href="/join" className="hover:text-white hover:underline">
                Apply for Membership
              </Link>
            </li>
            <li>
              <Link
                href="/join/status"
                className="hover:text-white hover:underline"
              >
                Applicant Status Tracker
              </Link>
            </li>
            <li>
              <Link href="/partner" className="hover:text-white hover:underline">
                Twin-Clubs & Sponsorships
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-wider text-rose-200 uppercase">
            Official Channels
          </h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-white/65">President</dt>
              <dd>
                <a
                  href={`mailto:${settings.president_email}`}
                  className="font-medium text-white hover:underline"
                >
                  {settings.president_email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/65">Secretary</dt>
              <dd>
                <a
                  href={`mailto:${settings.secretary_email}`}
                  className="font-medium text-white hover:underline"
                >
                  {settings.secretary_email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/65">Membership Inquiries</dt>
              <dd>
                <a
                  href={`mailto:${settings.membership_email}`}
                  className="font-medium text-white hover:underline"
                >
                  {settings.membership_email}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#140F2B] px-4 py-4 text-center text-xs text-white/65">
        © {new Date().getFullYear()} {settings.club_name} ({settings.district_code}
        ). RI Year {settings.ri_year} — &ldquo;{settings.ri_theme}&rdquo;.
      </div>
    </footer>
  );
}
