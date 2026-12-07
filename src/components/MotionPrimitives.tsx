"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RevealMask({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: EDITORIAL_EASE,
    },
  },
};

export function StaggerGroup({
  children,
  className = "",
  as = "div",
  role,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul";
  role?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    const Tag = as;
    return (
      <Tag className={className} role={role}>
        {children}
      </Tag>
    );
  }

  const Component = as === "ul" ? motion.ul : motion.div;

  return (
    <Component
      role={role}
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const Component = as === "li" ? motion.li : motion.div;

  return (
    <Component variants={staggerItemVariants} className={className}>
      {children}
    </Component>
  );
}

export function AnimatedCounter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const prefersReduced = useReducedMotion();

  // Extract prefix, numeric target, and suffix (e.g. "[30+]" -> "[", 30, "+]")
  const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const prefix = match?.[1] ?? "";
  const rawNum = match?.[2]?.replace(/,/g, "") ?? "";
  const target = Number.parseInt(rawNum, 10);
  const suffix = match?.[3] ?? "";
  const hasCommas = match?.[2]?.includes(",") ?? false;

  const [display, setDisplay] = useState(
    Number.isNaN(target) ? value : `${prefix}0${suffix}`
  );

  useEffect(() => {
    if (prefersReduced || Number.isNaN(target)) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const controls = animate(0, target, {
      duration: 1.4,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        const formatted = hasCommas ? rounded.toLocaleString() : String(rounded);
        setDisplay(`${prefix}${formatted}${suffix}`);
      },
    });

    return () => controls.stop();
  }, [inView, target, prefix, suffix, hasCommas, value, prefersReduced]);

  return <span ref={ref}>{prefersReduced ? value : display}</span>;
}

export function ParallaxMedia({
  children,
  className = "",
  offset = 24,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}
