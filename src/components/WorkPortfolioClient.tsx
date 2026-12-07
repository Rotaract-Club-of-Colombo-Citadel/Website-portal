"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { CLUB_AVENUES, type PublicClubEvent } from "@/lib/types";
import { StaggerGroup, StaggerItem } from "@/components/MotionPrimitives";

export function WorkPortfolioClient({
  projects,
}: {
  projects: PublicClubEvent[];
}) {
  const [selectedAvenue, setSelectedAvenue] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const filtered = projects.filter((p) => {
    const matchesAvenue =
      selectedAvenue === "ALL" || p.avenue === selectedAvenue;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.avenue.toLowerCase().includes(q);
    return matchesAvenue && matchesQuery;
  });

  return (
    <div className="space-y-8">
      <search className="rounded-3xl border border-white/10 bg-[#28125d]/45 p-5 backdrop-blur-md">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="relative flex-1">
            <label
              htmlFor="work-search"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-[#e06d88] uppercase"
            >
              Search Initiatives & Impact Stories
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/50"
                aria-hidden="true"
              />
              <input
                id="work-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder="e.g. Blizzard, STEM, Twin-Club, Launchpad..."
                className="w-full rounded-xl border border-white/15 bg-[#1b1537]/80 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-white/40"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by avenue"
            className="flex gap-1.5 overflow-x-auto pb-1"
          >
            {["ALL", ...CLUB_AVENUES].map((ave) => {
              const selected = selectedAvenue === ave;
              return (
                <button
                  key={ave}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedAvenue(ave)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition ${
                    selected
                      ? "bg-[#551323] text-white shadow-sm"
                      : "bg-[#1b1537]/60 text-white/70 hover:bg-[#28125d] hover:text-white"
                  }`}
                >
                  {ave === "ALL" ? "All Avenues" : ave}
                </button>
              );
            })}
          </div>
        </div>
      </search>

      <div aria-live="polite" className="text-xs font-semibold text-white/60">
        Showing {filtered.length} initiative{filtered.length === 1 ? "" : "s"}
      </div>

      <StaggerGroup className="grid gap-6 md:grid-cols-2">
        {filtered.map((item) => (
          <StaggerItem
            key={item.id}
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#28125d]/40 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#551323] hover:shadow-[0_14px_35px_rgba(85,19,35,0.25)]"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#551323] px-3 py-1 text-[11px] font-semibold text-white">
                    {item.avenue}
                  </span>
                  {item.is_flagship && (
                    <span className="rounded-full border border-white/15 bg-[#1b1537]/80 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#e06d88]">
                      Flagship
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-white/55">
                  {new Date(item.start_time).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h2 className="mt-4 font-heading text-xl font-bold text-white">
                [PLACEHOLDER] {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {item.description || item.summary}
              </p>

              {item.partner_logos.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.partner_logos.map((partner) => (
                    <span
                      key={partner}
                      className="rounded-full border border-white/15 bg-[#1b1537]/70 px-3 py-1 text-xs font-medium text-white/85"
                    >
                      Partner: {partner}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {Object.keys(item.impact_stats).length > 0 && (
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                {Object.entries(item.impact_stats).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] text-white/55">{k}</dt>
                    <dd className="font-display text-lg text-[#e06d88]">
                      {String(v)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
