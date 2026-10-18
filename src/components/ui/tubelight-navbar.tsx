"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface NavItem {
  name: string;
  href: string;
  /** Exact pathname that must match for this item to be active */
  activeOn?: string;
}

interface TubelightNavProps {
  items: NavItem[];
  activeHref: string;
  className?: string;
  onItemClick?: (item: NavItem) => void;
}

export function TubelightNav({
  items,
  activeHref,
  className,
  onItemClick,
}: TubelightNavProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    width: number;
    left: number;
    opacity: number;
  }>({ width: 0, left: 0, opacity: 0 });

  const activeIndex = items.findIndex((item) => {
    const target = item.activeOn ?? item.href;
    return target === activeHref;
  });

  useEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    const container = containerRef.current;
    if (!activeEl || !container) {
      setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();
    setIndicatorStyle({
      width: elRect.width,
      left: elRect.left - containerRect.left,
      opacity: 1,
    });
  }, [activeIndex, items]);

  return (
    <div ref={containerRef} className={cn("relative flex items-center", className)}>
      {/* Tubelight Glow Indicator */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 h-px"
          animate={{
            width: indicatorStyle.width,
            x: indicatorStyle.left,
            opacity: indicatorStyle.opacity,
          }}
          transition={{ type: "spring", stiffness: 380, damping: 36, mass: 0.8 }}
        >
          {/* The glowing line */}
          <div className="w-full h-px bg-[#D5F36A]" />
          {/* Glow bloom */}
          <div
            className="absolute left-1/2 -translate-x-1/2 -top-px w-3/4 h-3 rounded-full blur-md"
            style={{ background: "rgba(213,243,106,0.55)" }}
          />
          <div
            className="absolute left-1/2 -translate-x-1/2 -top-1 w-1/2 h-5 rounded-full blur-lg"
            style={{ background: "rgba(213,243,106,0.25)" }}
          />
        </motion.div>
      )}

      {/* Nav Items */}
      {items.map((item, i) => {
        const isActive = i === activeIndex;
        return (
          <a
            key={item.href}
            href={item.href}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            onClick={() => onItemClick?.(item)}
            className={cn(
              "relative px-3.5 py-2 text-sm font-medium transition-colors duration-200 rounded-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5F36A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2419]",
              isActive
                ? "text-[#D5F36A]"
                : "text-[#F5F1E7]/75 hover:text-[#F5F1E7]"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {item.name}
          </a>
        );
      })}
    </div>
  );
}
