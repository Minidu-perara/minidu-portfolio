"use client";

import { useEffect, useRef } from "react";
import { runCanvas } from "@/lib/canvas-loop";
import { dotPictures, type DotPictureName } from "@/lib/dot-pictures";

const ACROSS = 48;
/** A moment worth showing when nothing moves. */
const STILL_AT = 2.9;

const places = Array.from({ length: ACROSS * ACROSS }, (_, i) => {
  const x = ((i % ACROSS) + 0.5) / (ACROSS / 2) - 1;
  const y = (Math.floor(i / ACROSS) + 0.5) / (ACROSS / 2) - 1;
  const reach = Math.hypot(x, y);
  // Small dots fill the space around the picture and fade out before its corners.
  return { x, y, reach, rest: 0.17 * Math.min(1, Math.max(0, (1.12 - reach) / 0.4)) };
});

/**
 * A square of halftone dots that draws a moving picture. When `picture`
 * changes, the dots shrink and grow into the new one from the middle out.
 */
export function DotPicture({ picture, className }: { picture: DotPictureName; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const change = useRef({ from: picture, to: picture, at: -1 });
  const redraw = useRef(() => {});

  useEffect(() => {
    if (change.current.to === picture) return;
    change.current = { from: change.current.to, to: picture, at: performance.now() / 1000 };
    redraw.current();
  }, [picture]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const styles = getComputedStyle(canvas);
    const colors = [0, 1, 2, 3, 4].map((i) => styles.getPropertyValue(`--g${i}`).trim());
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sizes = new Float32Array(places.length);
    const tones = new Uint8Array(places.length).fill(1);
    let last = 0;

    const loop = runCanvas(canvas, ({ context, width, now, pointer }) => {
      const cell = width / ACROSS;
      const { from, to, at } = change.current;
      const ease = isStill ? 1 : 1 - Math.exp(-13 * Math.min(0.1, now - last));
      last = now;
      const paths = colors.map(() => new Path2D());
      places.forEach(({ x, y, reach, rest }, i) => {
        const showing = isStill || now - at > reach * 0.32 ? to : from;
        const dot = dotPictures[showing](x, y, isStill ? STILL_AT : now);
        const goal = Math.max(rest, dot.size);
        const color = dot.size > rest ? dot.color : 1;
        // A dot changes colour only while it is small.
        const isReady = isStill || color === tones[i] || sizes[i]! < 0.3;
        if (isReady) tones[i] = color;
        sizes[i]! += ((isReady ? goal : 0) - sizes[i]!) * ease;
        const px = ((x + 1) / 2) * width;
        const py = ((y + 1) / 2) * width;
        const near = Math.max(0, 1 - Math.hypot(px - pointer.x, py - pointer.y) / (cell * 6));
        const radius = cell * 0.48 * Math.min(1.1, sizes[i]! + near * 0.4);
        if (radius < 0.3) return;
        const path = paths[tones[i]!]!;
        path.moveTo(px + radius, py);
        path.arc(px, py, radius, 0, 7);
      });
      paths.forEach((path, i) => {
        context.fillStyle = colors[i]!;
        context.fill(path);
      });
    });
    redraw.current = loop.redraw;
    return loop.stop;
  }, []);

  return <canvas ref={ref} aria-hidden className={`aspect-square ${className ?? ""}`} />;
}
