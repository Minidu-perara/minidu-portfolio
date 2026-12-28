"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Starts the animations inside it when they come on screen. The page is
 * complete without it: only once this runs does `data-play="wait"` hold
 * things at their start, and `data-visible` pauses loops that are off screen.
 * The movement itself is in globals.css.
 */
export function InView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.dataset.play = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        const seen = entry!.isIntersecting;
        element.dataset.visible = String(seen);
        // Something taller than the screen may never show a third of itself.
        if (seen && (entry!.intersectionRatio > 0.3 || entry!.intersectionRect.height > window.innerHeight * 0.4)) element.dataset.play = "on";
      },
      { threshold: [0, 0.1, 0.2, 0.31, 0.5] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
