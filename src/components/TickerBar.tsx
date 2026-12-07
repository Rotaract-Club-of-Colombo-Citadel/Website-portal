import { Sparkles } from "lucide-react";

const DEFAULT_ANNOUNCEMENTS = [
  "[PLACEHOLDER] Welcome to the Rotaract Club of Colombo Citadel — RI District 3220",
  "[PLACEHOLDER] Prospective Membership Applications Now Open",
  "[PLACEHOLDER] Follow @raccolombocitadel for upcoming Community & Club Service projects",
  "Unified Member Portal, QR Pass & District 3220 Citations Tracker Live",
];


export function TickerBar({ riYear }: { riYear?: string }) {
  return null;
  const announcements = riYear
    ? [
        `[PLACEHOLDER] Welcome to the Rotaract Club of Colombo Citadel — RI Year ${riYear}`,
        ...DEFAULT_ANNOUNCEMENTS.slice(1),
      ]
    : DEFAULT_ANNOUNCEMENTS;

  const items = [...announcements, ...announcements];

  return (
    <div className="relative z-50 w-full overflow-hidden border-b border-white/10 bg-[#140f2b] py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-white/80">
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
        {items.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-3">
            <Sparkles className="h-3 w-3 shrink-0 text-[#e06d88]" aria-hidden="true" />
            <span>{text}</span>
            <span className="text-white/30">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
