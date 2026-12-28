"use client";

import { useEffect } from "react";

/**
 * Eased wheel scrolling. Phones already scroll smoothly, so Lenis
 * is only downloaded for a mouse or trackpad, and never with reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const wanted = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!wanted.matches) return;
    let stop = () => {};
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.12, autoRaf: true, anchors: true });
      stop = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);
  return null;
}
