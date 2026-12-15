"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const SESSION_KEY = "raccc_preloader_shown";
const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    try {
      if (prefersReduced || sessionStorage.getItem(SESSION_KEY) === "1") {
        window.dispatchEvent(new CustomEvent("raccc:preloader-exit"));
        return;
      }
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(true);

      const exitTimer = setTimeout(() => {
        setVisible(false);
        window.dispatchEvent(new CustomEvent("raccc:preloader-exit"));
      }, 3000);

      return () => clearTimeout(exitTimer);
    } catch {
      window.dispatchEvent(new CustomEvent("raccc:preloader-exit"));
    }
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: "0%", scale: 1, opacity: 1 }}
          exit={{
            y: "-100%",
            scale: 0.98,
            transition: { duration: 0.85, ease: CURTAIN_EASE },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#1b1537] px-6"
        >
          {/* Ambient radial glows */}
          <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#28125d]/80 blur-[120px]" />
          <div className="pointer-events-none absolute right-1/4 -bottom-24 h-96 w-96 rounded-full bg-[#551323]/65 blur-[120px]" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <div className="animate-preloader-pulse">
              <Image
                src="/logos/Club Logo White.png"
                alt="Rotaract Club of Colombo Citadel"
                width={280}
                height={88}
                className="h-14 w-auto object-contain sm:h-16 md:h-20"
                priority
              />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EDITORIAL_EASE }}
              className="mt-7 font-heading text-xs font-bold tracking-[0.3em] uppercase text-white/90 sm:text-sm"
            >
              ROTARACT CLUB OF COLOMBO CITADEL
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: EDITORIAL_EASE }}
              className="mt-2 font-display text-lg tracking-wider uppercase text-[#e06d88] sm:text-xl"
            >
              Together Towards Tomorrow
            </motion.p>

            <div className="mt-6 h-0.5 w-36 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.8, ease: CURTAIN_EASE }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#28125d] via-[#e06d88] to-[#551323]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
