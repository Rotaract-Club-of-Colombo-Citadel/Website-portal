"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { CLUB_AVENUES, type PublicClubEvent } from "@/lib/types";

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
      <search className="rounded-2xl border border-[#DDD6EA] bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <label htmlFor="work-search" className="mb-1 block text-xs font-bold text-[#1B1537] uppercase">
              Search Initiatives & Impact Stories
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#564D6E]"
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
                className="w-full rounded-xl border border-[#767676] py-2.5 pr-4 pl-10 text-sm text-[#1B1537]"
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
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ${
                    selected
                      ? "bg-[#28125D]/10 text-[#1B1537]"
                      : "text-[#564D6E] hover:bg-[#F2EFF8] hover:text-[#1B1537]"
                  }`}
                >
                  {ave === "ALL" ? "All Avenues" : ave}
                </button>
              );
            })}
          </div>
        </div>
      </search>

      <div aria-live="polite" className="text-xs font-semibold text-[#564D6E]">
        Showing {filtered.length} initiative{filtered.length === 1 ? "" : "s"}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#DDD6EA] bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#551323] px-3 py-1 text-xs font-bold text-white">
                    {item.avenue}
                  </span>
                  {item.is_flagship && (
                    <span className="rounded-full bg-[#28125D] px-2.5 py-1 text-[11px] font-bold text-white">
                      Flagship
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#564D6E]">
                  {new Date(item.start_time).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-[#1B1537]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#564D6E]">
                {item.description || item.summary}
              </p>

              {item.partner_logos.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.partner_logos.map((partner) => (
                    <span
                      key={partner}
                      className="rounded-md border border-[#DDD6EA] bg-[#FAF9FC] px-2.5 py-1 text-xs font-semibold text-[#1B1537]"
                    >
                      Partner: {partner}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {Object.keys(item.impact_stats).length > 0 && (
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[#DDD6EA] pt-4">
                {Object.entries(item.impact_stats).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] text-[#564D6E]">{k}</dt>
                    <dd className="text-base font-black text-[#28125D]">
                      {String(v)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
