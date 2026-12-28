"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ParallaxScrollingProps = {
  children: ReactNode;
  className?: string;
  /** ScrollTrigger positions: when the movement starts and when it is complete. */
  start?: string;
  end?: string;
};

/**
 * Osmo's parallax layers (osmo.supply), adapted for this site. Any element
 * inside marked `data-parallax-y` or `data-parallax-x` moves by that percentage
 * of its own size while this block scrolls past: the higher the number, the
 * further back the layer feels. Without JavaScript, or with reduced motion,
 * the layers simply stay where they are.
 */
export function ParallaxScrolling({ children, className, start = "top top", end = "bottom top" }: ParallaxScrollingProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let revert = () => {};

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      // The context undoes only what this block created.
      const context = gsap.context(() => {
        const timeline = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start, end, scrub: true } });
        for (const layer of root.querySelectorAll<HTMLElement>("[data-parallax-y], [data-parallax-x]")) {
          const { parallaxY = "0", parallaxX = "0" } = layer.dataset;
          timeline.to(layer, { yPercent: Number(parallaxY), xPercent: Number(parallaxX) }, 0);
        }
      }, root);
      revert = () => context.revert();
    });

    return () => {
      cancelled = true;
      revert();
    };
  }, [start, end]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
