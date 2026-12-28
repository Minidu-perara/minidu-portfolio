"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { onScrollFrame, range } from "@/lib/scroll";

type ScrollProgressProps = {
  children: ReactNode;
  className?: string;
  /** Where on the screen it starts (its top edge) and ends (its bottom edge): 0 is the top, 1 the bottom. */
  from?: number;
  to?: number;
};

/**
 * Sets `--p` from 0 to 1 as its content scrolls past, and marks each
 * `data-step` inside as "on" once it has been reached. Styles use `--p: 1` as
 * their default, so without a script, or with reduced motion, all is complete.
 */
export function ScrollProgress({ children, className, from = 0.62, to = from }: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const steps = [...element.querySelectorAll<HTMLElement>("[data-step]")];
    let shown = -1;
    return onScrollFrame(() => {
      const box = element.getBoundingClientRect();
      const screen = window.innerHeight;
      const progress = range(from * screen, box.top, box.bottom + (from - to) * screen);
      if (progress === shown) return;
      shown = progress;
      element.style.setProperty("--p", progress.toFixed(4));
      for (const step of steps) step.dataset.step = step.getBoundingClientRect().top < from * screen ? "on" : "wait";
    });
  }, [from, to]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
