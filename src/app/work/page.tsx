import type { Metadata } from "next";
import { listPublicEvents } from "@/lib/db";
import { WorkPortfolioClient } from "@/components/WorkPortfolioClient";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Our Work & Avenues",
};

export const dynamic = "force-dynamic";

export default function WorkPage() {
  const events = listPublicEvents();

  return (
    <div className="pb-24">
      <PageHero
        badge="Avenues of Service"
        title="Our Work & Flagship Portfolio"
        subtitle="[PLACEHOLDER] Explore how Colombo Citadel delivers measurable impact across Community Service, Professional Development, Club Service, International Service, Public Relations, and Sports."
      />

      <section className="mx-auto max-w-6xl px-6 pt-14">
        <WorkPortfolioClient projects={events} />
      </section>
    </div>
  );
}
