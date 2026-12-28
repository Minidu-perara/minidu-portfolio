"use client";

import { useEffect, useRef } from "react";
import { lifeOsSteps } from "@/content/profile";
import { legProgress, orbitLap, type Circle } from "@/lib/orbit";
import { onScrollFrame, range } from "@/lib/scroll";

/** Below Tailwind's `md`, where the drawing is a rail beside the steps. */
const BESIDE = "(max-width: 47.99rem)";

type Route = {
  id: string;
  width: number;
  height: number;
  agent: Circle;
  data: Circle;
  /** The check every change passes, as a ring around the data. */
  ring: number;
  legs: [string, string, string, string];
  /** Where a rejected change leaves the check. */
  turnedAway: { path: string; x: number; y: number; anchor: "start" | "end" };
  agentLabel: { x: number; y: number };
  dataLabel: { x: number; y: number };
  textSize: number;
};

const wideAgent = { cx: 170, cy: 262, r: 44 };
const wideData = { cx: 930, cy: 238, r: 108 };
const wide: Route = {
  id: "wide",
  width: 1200,
  height: 450,
  agent: wideAgent,
  data: wideData,
  ring: 160,
  legs: [
    orbitLap({ ...wideAgent, r: 84 }, 225),
    "M110.6 202.6 C 280 33, 682 6, 971.4 83.5",
    orbitLap({ ...wideData, r: 160 }, 285),
    "M971.4 83.5 C 1080 112, 1092 190, 1034 252",
  ],
  turnedAway: { path: "M902.2 395.6 C 830 383, 770 384, 706 404", x: 692, y: 411, anchor: "end" },
  agentLabel: { x: 170, y: 386 },
  dataLabel: { x: 930, y: 436 },
  textSize: 20,
};

/**
 * Phones: the same trip as a rail beside the steps, drawn at its real size.
 * Each step is 150 tall (auto-rows below), so the agent sits by "Read", the
 * trip by "Propose" and the data across "Check" and "Record".
 */
const railAgent = { cx: 56, cy: 72, r: 23 };
const railData = { cx: 56, cy: 446, r: 37 };
const rail: Route = {
  id: "rail",
  width: 112,
  height: 600,
  agent: railAgent,
  data: railData,
  ring: 54,
  legs: [
    orbitLap({ ...railAgent, r: 40 }, 90),
    "M56 112 C 0 112, 2 190, 52 232 C 92 266, 110 330, 110 446",
    orbitLap({ ...railData, r: 54 }, 0),
    "M110 446 C 110 482, 90 492, 74 474",
  ],
  turnedAway: { path: "M2 446 C 2 414, 4 392, 12 372", x: 1, y: 360, anchor: "start" },
  agentLabel: { x: 56, y: 16 },
  dataLabel: { x: 56, y: 526 },
  textSize: 14,
};

/**
 * How a change reaches Life OS: the agent reads, proposes, and every change
 * has to pass the check around the data before it lands. Drawn by the scroll;
 * complete without it.
 */
export function LifeOsPath() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const beside = window.matchMedia(BESIDE);
    const figure = root.querySelector<HTMLElement>("[data-routes]")!;
    const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
    const routes = [...root.querySelectorAll<SVGSVGElement>("[data-route]")].map((svg) => ({
      legs: [...svg.querySelectorAll<SVGPathElement>("[data-leg]")],
      capsule: svg.querySelector<SVGGElement>("[data-capsule]")!,
    }));
    let last = -1;

    return onScrollFrame(() => {
      const box = figure.getBoundingClientRect();
      const p = beside.matches
        ? // The rail: each leg is drawn while its own step passes the reading line.
          range(window.innerHeight * 0.7 - box.top, 0, box.height)
        : range(window.innerHeight * 0.72 - box.top, 0, window.innerHeight * 0.55);
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      const { current, drawn } = legProgress(p, lifeOsSteps.length);
      for (const { legs, capsule } of routes) {
        legs.forEach((leg, i) => {
          leg.style.strokeDashoffset = String(1 - drawn[i]!);
        });
        const leg = legs[current]!;
        const point = leg.getPointAtLength(leg.getTotalLength() * drawn[current]!);
        capsule.setAttribute("transform", `translate(${point.x} ${point.y})`);
      }
      root.dataset.landed = String(p > 0.995);
      steps.forEach((step, i) => {
        step.dataset.reached = String(i <= current);
      });
    });
  }, []);

  return (
    <div ref={rootRef} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-5 md:block">
      <div data-routes>
        <RouteDrawing route={wide} className="hidden w-full md:block" />
        <RouteDrawing route={rail} className="h-150 w-28 md:hidden" />
      </div>
      <ol className="grid auto-rows-[9.375rem] gap-x-8 md:mt-6 md:auto-rows-auto md:grid-cols-2 md:gap-y-6 lg:grid-cols-4">
        {lifeOsSteps.map((step, i) => (
          <li key={step.title} data-step className="group border-accent transition-colors duration-300 data-[reached=false]:border-line md:border-t md:pt-3">
            <p className="text-lg leading-snug font-medium text-bright transition-colors duration-300 max-md:group-data-[reached=false]:text-soft">
              {i + 1}. {step.title}
            </p>
            <p className="mt-1 text-base leading-normal text-pretty max-md:leading-[1.4]">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RouteDrawing({ route, className }: { route: Route; className: string }) {
  const { id, agent, data, turnedAway, agentLabel, dataLabel } = route;
  const end = route.legs[3].split(" ").slice(-2).join(" ");

  return (
    <svg data-route viewBox={`0 0 ${route.width} ${route.height}`} aria-hidden className={className}>
      <defs>
        <radialGradient id={`data-${id}`} cx="68%" cy="24%" r="95%">
          <stop offset="0" stopColor="var(--g3)" />
          <stop offset="0.34" stopColor="var(--g4)" />
          <stop offset="1" stopColor="var(--g0)" />
        </radialGradient>
      </defs>

      <circle {...agent} className="fill-raised stroke-soft/60" strokeWidth="1.5" />
      <g className="fill-bright">
        {[-1, 0, 1].map((i) => (
          <circle key={i} cx={agent.cx + i * agent.r * 0.36} cy={agent.cy} r={agent.r * 0.1} />
        ))}
      </g>
      <circle {...data} className="ripple fill-none stroke-accent" strokeWidth="1.5" />
      <circle {...data} fill={`url(#data-${id})`} />

      {/* The whole route, faint, then each leg drawn over it. */}
      <g fill="none" className="stroke-dim" strokeWidth="1.5" strokeDasharray="3 7">
        {route.legs.map((d) => (
          <path key={d} d={d} opacity="0.7" />
        ))}
        <path d={turnedAway.path} />
      </g>
      {route.legs.map((d) => (
        <path key={d} data-leg d={d} pathLength={1} fill="none" className="stroke-bright" strokeWidth="2.5" strokeLinecap="butt" strokeDasharray="1 1" strokeDashoffset="0" />
      ))}
      <g data-capsule transform={`translate(${end})`}>
        <circle r="10" className="fill-bright" opacity="0.25" />
        <circle r="5" className="fill-bright" />
      </g>

      <g className="fill-soft font-medium" fontSize={route.textSize}>
        <text {...agentLabel} textAnchor="middle">
          The agent
        </text>
        <text {...dataLabel} textAnchor="middle">
          My live data
        </text>
        <text x={turnedAway.x} y={turnedAway.y} textAnchor={turnedAway.anchor}>
          Turned away
        </text>
      </g>
    </svg>
  );
}
