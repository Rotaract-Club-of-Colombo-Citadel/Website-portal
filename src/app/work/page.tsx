import type { Metadata } from "next";
import { listPublicEvents } from "@/lib/db";
import { WorkPortfolioClient } from "@/components/WorkPortfolioClient";

export const metadata: Metadata = {
  title: "Our Work & Avenues",
};

export const dynamic = "force-dynamic";

export default function WorkPage() {
  const events = listPublicEvents();

  return (
    <div>
      <section className="bg-citadel-hero py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-extrabold tracking-widest text-rose-200 uppercase">
            Avenues of Service
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Our Work & Flagship Portfolio
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/85">
            Explore how Colombo Citadel delivers measurable impact across
            Community Service, Professional Development, Club Service,
            International Service, Public Relations, and Sports.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <WorkPortfolioClient projects={events} />
      </section>
    </div>
  );
}
