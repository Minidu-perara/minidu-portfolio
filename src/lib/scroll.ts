/**
 * Scroll-driven drawing: components read their own position
 * and write styles directly, so nothing re-renders while scrolling. Work
 * happens only on frames where the page actually moved.
 */

type Tick = () => void;

const subscribers = new Set<Tick>();
let frame = 0;

const schedule = () => {
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    subscribers.forEach((tick) => tick());
  });
};

/** Runs `tick` now and on every frame the page scrolls or resizes. */
export function onScrollFrame(tick: Tick): () => void {
  if (subscribers.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  subscribers.add(tick);
  tick();
  return () => {
    subscribers.delete(tick);
    if (subscribers.size > 0) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

/** Where `value` sits between `from` and `to`, clamped to 0–1. */
export const range = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));
