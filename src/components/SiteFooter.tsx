import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Youtube,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const socials = [
    {
      icon: Facebook,
      label: "Facebook",
      href: settings.social_links.facebook,
    },
    {
      icon: Instagram,
      label: "Instagram",
      href: settings.social_links.instagram,
    },
    {
      icon: Linkedin,
      label: "LinkedIn",
      href: settings.social_links.linkedin,
    },
    {
      icon: Youtube,
      label: "YouTube",
      href: settings.social_links.youtube,
    },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="border-t border-white/10 bg-[#140f2b] text-white/80">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <Image
                src="/logos/Club Logo White.png"
                alt={settings.club_name}
                width={160}
                height={48}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <h3 className="mt-5 font-heading text-lg font-bold text-white">
              {settings.club_name}
            </h3>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-white/65">
              {settings.hero_subtitle}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#28125d]/50 text-white/75 transition-colors hover:border-[#551323] hover:bg-[#551323] hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Our Story & Board", href: "/about" },
                { label: "Avenues & Projects", href: "/work" },
                { label: "Events Calendar", href: "/events" },
                { label: "Apply for Membership", href: "/join" },
                { label: "Application Status", href: "/join/status" },
                { label: "Partner With Us", href: "/partner" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/65 transition-colors hover:text-[#e06d88]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Channels */}
          <div className="md:col-span-4">
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase text-white">
              Official Channels
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3 text-white/70">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#e06d88]" aria-hidden="true" />
                <div className="space-y-1">
                  <div>
                    <a
                      href={`mailto:${settings.president_email}`}
                      className="hover:text-white"
                    >
                      {settings.president_email}
                    </a>
                  </div>
                  <div className="text-xs text-white/55">
                    <a
                      href={`mailto:${settings.secretary_email}`}
                      className="hover:text-white"
                    >
                      {settings.secretary_email}
                    </a>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3 text-white/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e06d88]" aria-hidden="true" />
                <span>
                  Colombo, Sri Lanka · {settings.district_code}
                </span>
              </li>
            </ul>
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#28125d]/40 p-4">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#e06d88]">
                Member Portal & Pass
              </div>
              <p className="mt-1 text-xs text-white/65">
                Access your rotating QR Pass, event check-ins, and Executive Command Center.
              </p>
              <Link
                href="/my-pass"
                className="mt-2.5 inline-block text-xs font-semibold text-white underline decoration-[#551323] underline-offset-4 hover:text-[#e06d88]"
              >
                Open Member Portal →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.club_name}. Sponsored by{" "}
            {settings.sponsor_club}.
          </p>
          <p>
            {settings.district_code} · RI Year {settings.ri_year} — &ldquo;{settings.ri_theme}&rdquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
