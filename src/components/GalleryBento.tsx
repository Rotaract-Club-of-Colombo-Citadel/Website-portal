"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { StaggerGroup, StaggerItem } from "@/components/MotionPrimitives";
import type { GalleryItem } from "@/data/gallery";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function GallerySlideCard({
  item,
  cardIndex,
}: {
  item: GalleryItem;
  cardIndex: number;
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();
  const hasMultiple = item.images.length > 1;

  useEffect(() => {
    if (!hasMultiple || paused || prefersReduced) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const staggerMs = (cardIndex * 1200) % 3600;

    const startTimeout = setTimeout(() => {
      setActiveImageIdx((prev) => (prev + 1) % item.images.length);
      intervalId = setInterval(() => {
        setActiveImageIdx((prev) => (prev + 1) % item.images.length);
      }, 3800);
    }, 3800 + staggerMs);

    return () => {
      clearTimeout(startTimeout);
      if (intervalId) clearInterval(intervalId);
    };
  }, [hasMultiple, paused, prefersReduced, cardIndex, item.images.length]);

  const spanClasses =
    item.span === "large"
      ? "md:col-span-1 md:row-span-2 min-h-[300px] md:min-h-[440px]"
      : item.span === "wide"
        ? "md:col-span-2 min-h-[220px]"
        : "min-h-[220px]";

  return (
    <StaggerItem
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#1b1537] transition-all duration-300 hover:border-[#551323] hover:shadow-[0_16px_40px_rgba(85,19,35,0.28)] ${spanClasses}`}
    >
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative flex h-full min-h-full w-full flex-col justify-between p-6"
      >
        {/* Background Photo(s) */}
        <div className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          {hasMultiple ? (
            item.images.map((src, idx) => {
              const isCurrent = idx === activeImageIdx;
              return (
                <motion.div
                  key={src}
                  initial={false}
                  animate={
                    prefersReduced
                      ? { opacity: isCurrent ? 1 : 0 }
                      : {
                          opacity: isCurrent ? 1 : 0,
                          scale: isCurrent ? 1 : 1.04,
                        }
                  }
                  transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={src}
                    alt={`${item.title} — photo ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              );
            })
          ) : (
            <Image
              src={item.images[0]}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-full w-full object-cover"
            />
          )}

          {/* Readability Bottom Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1b1537]/90 via-[#1b1537]/30 to-transparent" />
        </div>

        {/* Top Row: Category Pill + Mini Progress Dots */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="rounded-full border border-white/15 bg-[#1b1537]/80 px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#e06d88] backdrop-blur-md">
            {item.category}
          </span>

          {hasMultiple && (
            <div
              aria-label={`${item.title} slideshow progress`}
              className="flex items-center gap-1.5 rounded-full bg-[#1b1537]/65 px-2.5 py-1.5 backdrop-blur-md"
            >
              {item.images.map((src, idx) => {
                const isCurrent = idx === activeImageIdx;
                return (
                  <button
                    key={src}
                    type="button"
                    aria-label={`View photo ${idx + 1} of ${item.images.length}`}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-5 bg-[#e06d88]"
                        : "w-1.5 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Row: Title & Caption */}
        <div className="relative z-10 mt-16">
          <h3 className="font-heading text-lg font-bold text-white transition-colors duration-300 group-hover:text-[#e06d88]">
            {item.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/80">
            {item.caption}
          </p>
        </div>
      </div>
    </StaggerItem>
  );
}

export function GalleryBento({ items }: { items: GalleryItem[] }) {
  return (
    <StaggerGroup className="mt-12 grid gap-4 md:grid-cols-3 md:grid-rows-2">
      {items.map((item, idx) => (
        <GallerySlideCard key={item.id} item={item} cardIndex={idx} />
      ))}
    </StaggerGroup>
  );
}
