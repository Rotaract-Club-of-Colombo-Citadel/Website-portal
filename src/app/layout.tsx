import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import { getCurrentMember } from "@/lib/auth";
import { getSiteSettings, listMembers } from "@/lib/db";
import { Preloader } from "@/components/Preloader";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { TickerBar } from "@/components/TickerBar";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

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

  // Select representatives per role for quick preview/testing in header
  const members = listMembers().filter((m) => m.status === "ACTIVE");
  const demoAccounts = members.slice(0, 12).map((m) => ({
    id: m.id,
    full_name: m.full_name,
    role: m.role,
    avenue: m.avenue,
  }));

  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${poppins.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-[#1b1537] text-[#f8f7fc] antialiased selection:bg-[#551323] selection:text-white">
        <SmoothScrollProvider>
          <Preloader />
          <a href="#content" className="skip-link visually-hidden">
            Skip to main content
          </a>
          <TickerBar riYear={settings.ri_year} />
          <SiteHeader
            currentMember={currentMember}
            demoAccounts={demoAccounts}
            riYear={settings.ri_year}
          />
          <main id="content" tabIndex={-1} className="min-h-[70vh] flex-1 outline-none">
            {children}
          </main>
          <SiteFooter settings={settings} />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
