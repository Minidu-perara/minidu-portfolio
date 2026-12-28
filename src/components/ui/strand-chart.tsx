"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RollingNumber } from "@/components/ui/rolling-number";
import { Segmented } from "@/components/ui/segmented";
import { pointOn, strandPath, strands, toShares } from "@/lib/strands";

const REVEAL_SECONDS = 1.4;
/** Matches the labels' transition in globals.css, so strands and labels move as one. */
const MOVE_SECONDS = 0.75;

const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 4;
/** Evenly scattered but always the same for the same dot. */
const scatter = (i: number, ratio: number) => (i * ratio) % 1;

type StrandChartProps = { label: string; periods: readonly string[]; items: { name: string; values: readonly number[]; color: string }[]; caption: { dots: string; strands: string } };

/**
 * One band of light that fans out by share, with one dot travelling for every
 * entry. Switching period moves the same strands to their new places. With
 * reduced motion it is drawn once, already in place; the SVG is for no script.
 */
export function StrandChart({ label, periods, items, caption }: StrandChartProps) {
  const strandsRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [period, setPeriod] = useState(0);
  const values = items.map((item) => item.values[period]!);
  const target = useRef(values);
  const redraw = useRef<() => void>(() => {});
  const set = strands(toShares(values));

  useEffect(() => {
    target.current = items.map((item) => item.values[period]!);
    redraw.current();
  }, [items, period]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    // The strands rarely change, so they have a canvas of their own: painting them again for every step of the dots made scrolling stutter.
    const strandCanvas = strandsRef.current;
    const strandContext = strandCanvas?.getContext("2d");
    if (!canvas || !context || !strandCanvas || !strandContext) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const styles = getComputedStyle(canvas);
    const band = styles.getPropertyValue("--g1").trim();
    const [bright, ink] = ["bright", "ink"].map((name) => styles.getPropertyValue(`--color-${name}`).trim()) as [string, string];
    const colors = items.map((_, i) => styles.getPropertyValue(`--color-strand-${i + 1}`).trim());

    let frame = 0;
    let last = 0;
    let seconds = 0;
    let revealed = 0;
    let aim = target.current;
    let from = { shares: toShares(aim), counts: [...aim] };
    let now = from;
    let moved = MOVE_SECONDS;
    let scale = 1;
    const strength = items.map(() => 1);
    let painted = "";
    let shown = 0;

    const draw = (time: number) => {
      if (!still) frame = requestAnimationFrame(draw);
      const step = still ? 60 : Math.min(0.1, last ? (time - last) / 1000 : 0);
      last = time;
      if (!still) seconds += step;
      if (still || canvas.closest<HTMLElement>("[data-play]")?.dataset.play === "on") revealed += step;
      if (target.current !== aim) {
        aim = target.current;
        from = now;
        moved = 0;
      }
      moved += step;
      const e = easeOut(moved / MOVE_SECONDS);
      const mix = (a: number[], b: readonly number[]) => a.map((value, i) => value + (b[i]! - value) * e);
      now = { shares: mix(from.shares, toShares(aim)), counts: mix(from.counts, aim) };

      const { width, height } = canvas;
      const front = easeOut(revealed / REVEAL_SECONDS) * 1.25;
      const shape = strands(now.shares);
      const over = pointer.current && shape.findIndex((strand) => within(strand, pointer.current!));
      // The strand under the pointer stays lit while the others step back.
      shape.forEach((_, i) => {
        const wanted = over === null || over === -1 || over === i ? 1 : 0.3;
        strength[i]! += (wanted - strength[i]!) * (1 - Math.exp(-step * 9));
      });
      const looks = [width, height, ...now.shares, ...strength].map((value) => value.toFixed(4)).join();
      const reached = Math.min(front, 1.25);
      if (looks !== painted || reached !== shown) {
        // While the chart arrives, what lies behind the front stays as it is and is not painted again.
        const left = looks === painted ? Math.max(0, Math.floor((shown - 0.25) * width)) : 0;
        const right = Math.min(width, Math.ceil(reached * width));
        [painted, shown] = [looks, reached];
        strandContext.save();
        strandContext.beginPath();
        strandContext.rect(left, 0, right - left, height);
        strandContext.clip();
        strandContext.clearRect(0, 0, width, height);
        shape.forEach((strand, i) => {
          const fill = strandContext.createLinearGradient(0, 0, width, 0);
          fill.addColorStop(0, band);
          fill.addColorStop(0.22, band);
          fill.addColorStop(0.7, colors[i]!);
          fill.addColorStop(1, colors[i]!);
          strandContext.globalAlpha = 0.94 * strength[i]!;
          strandContext.fillStyle = fill;
          strandContext.fill(new Path2D(strandPath(strand, width, height)));
        });
        if (reached < 1.25) {
          const veil = strandContext.createLinearGradient((reached - 0.25) * width, 0, reached * width, 0);
          veil.addColorStop(0, "#000");
          veil.addColorStop(1, "transparent");
          strandContext.globalAlpha = 1;
          strandContext.globalCompositeOperation = "destination-in";
          strandContext.fillStyle = veil;
          strandContext.fillRect(0, 0, width, height);
        }
        strandContext.restore();
      }

      context.clearRect(0, 0, width, height);
      if (front <= 0) return;
      // Light dots on the dark end of the band, dark dots on the bright strands.
      const dots = context.createLinearGradient(0, 0, width, 0);
      dots.addColorStop(0.36, bright);
      dots.addColorStop(0.56, ink);
      context.fillStyle = dots;

      // One dot per entry, each in its own lane at its own pace.
      shape.forEach((strand, i) => {
        const count = Math.ceil(now.counts[i]!);
        for (let n = 0; n < count; n++) {
          const seed = n + 1 + i * 131;
          const lane = 0.1 + 0.8 * scatter(seed, 0.618034);
          const t = (scatter(seed, 0.754878) + seconds * (0.12 + 0.08 * scatter(seed, 0.569841))) % 1;
          const { x, y } = pointOn(strand, t, lane);
          const appears = Math.min(1, now.counts[i]! - n);
          // Faint at both ends and, while the chart arrives, at the front.
          const ends = Math.min(1, x / 0.08, (1 - x) / 0.05, (front - x) / 0.25);
          context.globalAlpha = 0.85 * strength[i]! * appears * Math.max(0, ends);
          context.beginPath();
          context.arc(x * width, y * height, scale * (1.5 + 1.1 * scatter(seed, 0.414214)), 0, 7);
          context.fill();
        }
      });
    };

    const resize = new ResizeObserver(() => {
      scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = strandCanvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = strandCanvas.height = Math.round(canvas.clientHeight * scale);
      painted = "";
      redraw.current();
    });
    if (still) {
      redraw.current = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };
    }
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry!.isIntersecting) frame = requestAnimationFrame(draw);
    });
    resize.observe(canvas);
    watch.observe(canvas);
    canvas.dataset.ready = "true";
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      delete canvas.dataset.ready;
    };
  }, [items]);

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    pointer.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  };
  const leave = () => {
    pointer.current = null;
  };

  return (
    <>
      <Segmented label={label} items={periods} value={period} onChange={setPeriod} />
      <div className="mt-8 grid h-[23rem] grid-cols-[1fr_7.25rem] gap-4 sm:h-[26rem] sm:grid-cols-[1fr_12rem] sm:gap-7 lg:h-[30rem]">
        <div aria-hidden className="strands relative" onPointerMove={point} onPointerDown={point} onPointerLeave={leave} onPointerCancel={leave}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <defs>
              {items.map(({ name, color }, i) => (
                <linearGradient key={name} id={`strand-${i}`}>
                  <stop offset="0.22" stopColor="var(--g1)" />
                  <stop offset="0.7" stopColor={color} />
                </linearGradient>
              ))}
            </defs>
            {set.map((strand, i) => (
              <path key={items[i]!.name} d={strandPath(strand, 100, 100)} fill={`url(#strand-${i})`} opacity="0.94" />
            ))}
          </svg>
          <canvas ref={strandsRef} className="absolute inset-0 size-full" />
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
        </div>
        <ul className="relative">
          {items.map(({ name }, i) => (
            <li key={name} className="strand-label" style={{ top: `${(set[i]!.end * 100).toFixed(2)}%`, "--i": i } as React.CSSProperties}>
              <span className="display block text-[2.25rem] leading-none text-bright sm:text-[3.25rem]">
                <RollingNumber value={values[i]!} />
              </span>
              <span className="block text-[0.9375rem] leading-tight sm:text-base">{name}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6 text-[0.9375rem] text-dim">
        <span className="noscript:hidden">{caption.dots}</span> {caption.strands}
      </p>
    </>
  );
}

function within(strand: Parameters<typeof pointOn>[0], { x, y }: { x: number; y: number }) {
  // x only ever grows with t, so halving finds the point under the pointer.
  let [low, high] = [0, 1];
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    if (pointOn(strand, t, 0.5).x < x) low = t;
    else high = t;
  }
  return Math.abs(pointOn(strand, low, 0.5).y - y) <= strand.thickness / 2;
}
