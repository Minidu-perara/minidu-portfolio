"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { dayShape } from "@/lib/day-shape";

const DRAW_SECONDS = 1.7;
const DAY_SECONDS = 8;
const REST_SECONDS = 0.8;
const REWIND_SECONDS = 0.7;
/** Where the chart stands still: 20:00, the busiest hour of the sample. */
const STILL = 20 / 24;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const pad = (value: number) => String(value).padStart(2, "0");
const percent = (value: number, of: number) => `${((value / of) * 100).toFixed(2)}%`;

type Shape = ReturnType<typeof dayShape>;

/** What the counters say at a moment of the day, to the nearest quarter of an hour. */
function readingAt({ above, below }: Shape, at: number) {
  const quarter = Math.round(at * 96);
  return {
    hour: pad(Math.floor(quarter / 4)),
    minute: pad((quarter % 4) * 15),
    above: String(Math.round(above[0]!.valueAt(at))),
    below: String(Math.round(below[0]!.valueAt(at))),
  };
}

type DayChartProps = {
  /** One list per day, today first, evenly spaced from midnight to midnight. */
  above: number[][];
  below: number[][];
  labels: { above: string; below: string; earlier: string };
  description: string;
};

/**
 * A day that plays itself: the lines draw in, then a marker walks through the
 * hours reading out both counts. Pointing at the chart takes hold of it.
 */
export function DayChart({ above, below, labels, description }: DayChartProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const heldAt = useRef<number | null>(null);
  const moveTo = useRef<(at: number) => void>(() => {});
  const shape = dayShape(above, below);
  const [today, todayBelow] = [shape.above[0]!, shape.below[0]!];
  const still = readingAt(shape, STILL);

  useEffect(() => {
    const root = rootRef.current;
    const chart = chartRef.current;
    if (!root || !chart) return;
    const drawnShape = dayShape(above, below);
    const [up, down] = [drawnShape.above[0]!, drawnShape.below[0]!];
    const find = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
    const texts = { hour: find("hour"), minute: find("minute"), above: find("above"), below: find("below") };
    const dots = [find("dot-above"), find("dot-below")] as const;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const show = (at: number, lit = at, drawn = 1) => {
      chart.style.setProperty("--at", at.toFixed(4));
      chart.style.setProperty("--lit", lit.toFixed(4));
      chart.style.setProperty("--drawn", drawn.toFixed(4));
      dots[0].style.top = percent(up.heightAt(at), up.height);
      dots[1].style.top = percent(down.heightAt(at), down.height);
      const next = readingAt(drawnShape, at);
      for (const key of ["hour", "minute", "above", "below"] as const) if (texts[key].textContent !== next[key]) texts[key].textContent = next[key];
    };
    moveTo.current = calm ? (at) => show(at, 1) : () => {};
    if (calm) return;

    show(0, 0, 0);
    let frame = 0;
    let last = 0;
    let at = 0;
    let phase: "draw" | "rest" | "rewind" | "play" = "draw";
    let clock = 0;
    let from = 1;

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const seconds = Math.min(0.1, last ? (now - last) / 1000 : 0);
      last = now;
      clock += seconds;
      if (phase === "draw") {
        at = easeInOut(Math.min(1, clock / DRAW_SECONDS));
        if (clock >= DRAW_SECONDS) [phase, clock] = ["rest", 0];
        return show(at, at, at);
      }
      if (heldAt.current !== null) {
        // Follows the pointer with a little weight, and plays on from where it was let go.
        at += (heldAt.current - at) * (1 - Math.exp(-seconds * 11));
        [phase, clock] = ["play", 0];
      } else if (phase === "rest" && clock >= REST_SECONDS) {
        [phase, clock, from] = ["rewind", 0, at];
      } else if (phase === "rewind") {
        at = from * (1 - easeInOut(Math.min(1, clock / REWIND_SECONDS)));
        if (clock >= REWIND_SECONDS) [phase, clock] = ["play", 0];
      } else if (phase === "play") {
        at = Math.min(1, at + seconds / DAY_SECONDS);
        if (at === 1) [phase, clock] = ["rest", 0];
      }
      show(at);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (entry!.isIntersecting) frame = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    watch.observe(chart);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [above, below]);

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    heldAt.current = Math.min(1, Math.max(0, (event.clientX - left) / width));
    moveTo.current(heldAt.current);
  };
  const release = () => {
    heldAt.current = null;
  };

  const svg = { viewBox: `0 0 ${today.width} ${today.height}`, preserveAspectRatio: "none", className: "absolute inset-0 size-full overflow-visible" } as const;

  return (
    <div ref={rootRef}>
      <div aria-hidden className="mb-6 flex flex-wrap items-end gap-x-10 gap-y-5 md:mb-8">
        <p className="display w-full text-[clamp(3.25rem,2.4rem+3vw,5.5rem)] leading-none text-bright sm:w-[2.7em]">
          <span data-hour className="tabular-nums">
            {still.hour}
          </span>
          :
          <span data-minute className="tabular-nums">
            {still.minute}
          </span>
        </p>
        <Reading swatch="bg-series-a" label={labels.above} name="above" value={still.above} />
        <Reading swatch="bg-series-b" label={labels.below} name="below" value={still.below} />
      </div>
      <div
        ref={chartRef}
        role="img"
        aria-label={description}
        className="day-chart relative h-60 touch-pan-y sm:h-80 lg:h-[25rem]"
        style={{ "--at": STILL } as React.CSSProperties}
        onPointerMove={hold}
        onPointerDown={hold}
        onPointerLeave={release}
        onPointerUp={(event) => event.pointerType !== "mouse" && release()}
        onPointerCancel={release}
      >
        <svg {...svg} aria-hidden style={{ clipPath: "inset(-10% calc((1 - var(--drawn, 1)) * 100%) -10% 0)" }}>
          <path d={`M0 ${shape.middle}H${today.width}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          {[...shape.above, ...shape.below].map(({ line }, i) => {
            const age = i % shape.above.length;
            const tone = i < shape.above.length ? "stroke-series-a" : "stroke-series-b";
            return <path key={line} d={line} fill="none" className={tone} strokeWidth={age === 0 ? 2 : 1.25} opacity={[0.45, 0.32, 0.2][age]} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <div aria-hidden className="absolute inset-0" style={{ clipPath: "inset(-10% calc((1 - var(--lit, 1)) * 100%) -10% 0)" }}>
          <svg {...svg}>
            <defs>
              <linearGradient id="day-above" x1="0" x2="0" y1="0" y2={shape.middle} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="var(--color-series-a)" stopOpacity="0.55" />
                <stop offset="1" stopColor="var(--color-series-a)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="day-below" x1="0" x2="0" y1={shape.middle} y2={today.height} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="var(--color-series-b)" stopOpacity="0" />
                <stop offset="1" stopColor="var(--color-series-b)" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path d={today.area} fill="url(#day-above)" />
            <path d={todayBelow.area} fill="url(#day-below)" />
            <path d={today.line} fill="none" className="day-line stroke-series-a" vectorEffect="non-scaling-stroke" />
            <path d={todayBelow.line} fill="none" className="day-line stroke-series-b" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <span aria-hidden className="day-marker" />
        <span aria-hidden data-dot-above className="day-dot text-series-a" style={{ top: percent(today.heightAt(STILL), today.height) }} />
        <span aria-hidden data-dot-below className="day-dot text-series-b" style={{ top: percent(todayBelow.heightAt(STILL), today.height) }} />
      </div>
      <div className="mt-4 flex justify-between text-sm text-dim" aria-hidden>
        {["00:00", "06:00", "12:00", "18:00", "24:00"].map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
      <p className="mt-3 text-[0.9375rem] text-dim">
        <span className="sr-only">Orange: {labels.above}. Blue: {labels.below}. </span>
        Faint lines: {labels.earlier}.
      </p>
    </div>
  );
}

function Reading({ swatch, label, name, value }: { swatch: string; label: string; name: "above" | "below"; value: string }) {
  return (
    <p className="leading-tight">
      <span {...{ [`data-${name}`]: true }} className="display block min-w-[2ch] text-[2rem] text-bright tabular-nums md:text-[2.5rem]">
        {value}
      </span>
      <span className="mt-1 flex items-center gap-2 text-[0.9375rem]">
        <span className={`size-2.5 rounded-full ${swatch}`} />
        {label}
      </span>
    </p>
  );
}
