import type { Metadata } from "next";
import "./globals.css";
import { getCurrentMember } from "@/lib/auth";
import { getSiteSettings, listMembers } from "@/lib/db";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Rotaract Club of Colombo Citadel | RI District 3220",
    template: "%s | Rotaract Colombo Citadel",
  },
  description:
    "Official portal of the Rotaract Club of Colombo Citadel (RI District 3220) — leadership, community impact, membership applications, QR event check-ins, and District citations.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = getSiteSettings();
  const currentMember = await getCurrentMember();

  // Select one representative per role for quick preview/testing in header
  const members = listMembers().filter((m) => m.status === "ACTIVE");
  const demoAccounts = members.slice(0, 12).map((m) => ({
    id: m.id,
    full_name: m.full_name,
    role: m.role,
    avenue: m.avenue,
  }));

  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-[#FAF9FC] text-[#1B1537] antialiased">
        <a href="#content" className="skip-link visually-hidden">
          Skip to main content
        </a>
        <SiteHeader
          currentMember={currentMember}
          demoAccounts={demoAccounts}
          riYear={settings.ri_year}
        />
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
