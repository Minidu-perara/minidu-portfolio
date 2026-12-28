/** Geometry for the Life OS path: two orbits and the flight between them. */

export type Circle = { cx: number; cy: number; r: number };

const round = (value: number) => Math.round(value * 10) / 10 + 0;

/** A point on the circle, in degrees clockwise from the right-hand side. */
export function onOrbit({ cx, cy, r }: Circle, degrees: number): { x: number; y: number } {
  const angle = (degrees * Math.PI) / 180;
  return { x: round(cx + r * Math.cos(angle)), y: round(cy + r * Math.sin(angle)) };
}

/** One clockwise lap, starting and ending at `degrees`. */
export function orbitLap(circle: Circle, degrees: number): string {
  const start = onOrbit(circle, degrees);
  const across = onOrbit(circle, degrees + 180);
  const arc = `A${circle.r} ${circle.r} 0 0 1`;
  return `M${start.x} ${start.y} ${arc} ${across.x} ${across.y} ${arc} ${start.x} ${start.y}`;
}

/** Splits overall progress into legs drawn one after another. */
export function legProgress(progress: number, legs: number): { current: number; drawn: number[] } {
  const travelled = progress * legs;
  return {
    current: Math.min(legs - 1, Math.floor(travelled)),
    drawn: Array.from({ length: legs }, (_, i) => Math.min(1, Math.max(0, travelled - i))),
  };
}
