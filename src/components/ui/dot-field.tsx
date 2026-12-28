"use client";

import { useEffect, useRef } from "react";
import { runCanvas } from "@/lib/canvas-loop";

const COLUMNS = 34;
const ROWS = 10;
const LIGHT_UP = 1.4;

const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Grows a little past full size, then settles. */
const pop = (t: number) => (t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

/**
 * 340 dots, one per test. They light up from left to right in step with the
 * number beside them, then keep a slow swell and lean toward the pointer.
 * The CSS dots underneath are the version without a script.
 */
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const styles = getComputedStyle(canvas);
    const colors = [1, 2, 3, 4].map((i) => styles.getPropertyValue(`--g${i}`).trim());
    let started = 0;
    let fill: { style: CanvasGradient; width: number } | undefined;

    // Mostly left to right, with enough stagger that the front is not a straight edge.
    const lightsAt = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
      const column = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      return Math.min(1, Math.max(0, (column + 2.4 * Math.sin(row * 1.9) + 2.4) / (COLUMNS + 4.8)));
    });

    const loop = runCanvas(canvas, ({ context, width, now, pointer }) => {
      const cell = width / COLUMNS;
      if (fill?.width !== width) {
        const style = context.createLinearGradient(0, 0, width, 0);
        colors.forEach((color, i) => style.addColorStop([0, 0.36, 0.68, 1][i]!, color));
        fill = { style, width };
      }
      const playing = canvas.closest<HTMLElement>("[data-play]")?.dataset.play === "on";
      if (playing) started ||= now;
      const seconds = started ? now - started : 0;
      context.fillStyle = fill.style;
      lightsAt.forEach((at, i) => {
        const x = ((i % COLUMNS) + 0.5) * cell;
        const y = (Math.floor(i / COLUMNS) + 0.5) * cell;
        // The moment the eased count reaches this dot.
        const lit = started ? pop(Math.min(1, Math.max(0, (seconds - LIGHT_UP * (1 - Math.cbrt(1 - at))) / 0.35))) : 0;
        const swell = 0.09 * Math.sin(x / cell / 3.2 + y / cell / 5 - seconds * 2.8) * easeOut(Math.min(1, Math.max(0, seconds - LIGHT_UP)));
        const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / (cell * 4.5));
        context.globalAlpha = 0.2 + 0.8 * Math.min(1, lit);
        context.beginPath();
        context.arc(x, y, cell * (0.12 + lit * (0.19 + swell + near * 0.13)), 0, 7);
        context.fill();
      });
      canvas.dataset.ready = "true";
    });
    return loop.stop;
  }, []);

  return (
    <div className="dot-field relative size-full">
      <canvas ref={ref} className="absolute inset-0 size-full" />
    </div>
  );
}
