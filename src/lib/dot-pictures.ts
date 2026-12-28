/**
 * Pictures made of halftone dots, one per project. Each is a function of a
 * dot's place (-1 to 1 both ways, y pointing down) and the time in seconds,
 * and says how large that dot is (0 to 1) and which gradient colour it takes
 * (--g1 to --g4).
 */

export type DotPictureName = "watch" | "bins" | "dumbbell" | "rings";
export type Dot = { size: number; color: number };

const BLUE = 1;
const CREAM = 2;
const ORANGE = 3;
const RED = 4;
const NONE: Dot = { size: 0, color: BLUE };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const fract = (value: number) => value - Math.floor(value);
/** 1 on a line, fading to 0 at `width` either side of it. */
const line = (distance: number, width: number) => clamp(1.5 * (1 - Math.abs(distance) / width));
/** Inside a box when both values are positive. */
const within = (value: number, half: number) => half - Math.abs(value);
const biggest = (...dots: Dot[]) => dots.reduce((a, b) => (b.size > a.size ? b : a), NONE);

/** The motion sensor: steady walking, one sharp fall, then stillness. */
const FALL_EVERY = 2.6;
const SPEED = 0.62;
export function motion(u: number) {
  const at = fract(u / FALL_EVERY) * FALL_EVERY;
  if (at > 1.25 && at < 1.75) return { height: Math.sin(((at - 1.25) / 0.5) * Math.PI * 3) * 0.4, fall: true };
  if (at >= 1.75 && at < 2.2) return { height: 0, fall: false };
  return { height: 0.085 * Math.sin(u * 15), fall: false };
}

function watch(x: number, y: number, t: number): Dot {
  const r = Math.hypot(x, y);
  const strap: Dot = { size: Math.abs(y) > 0.7 && within(x, 0.33) > 0 ? 0.5 : 0, color: BLUE };
  const face: Dot = { size: 0.95 * line(r - 0.68, 0.075), color: CREAM };
  // Once the fall reaches the middle, an alert goes out.
  const since = (fract((t * SPEED) / FALL_EVERY) * FALL_EVERY - 1.6) / SPEED;
  const alert: Dot = { size: since > 0 && since < 1.7 ? line(r - 0.76 - since * 0.3, 0.07) * (1 - since / 1.7) : 0, color: RED };
  if (r > 0.6) return biggest(r < 0.74 ? NONE : strap, face, alert);
  const u = x + t * SPEED;
  const here = motion(u);
  const slope = (motion(u + 0.01).height - here.height) / 0.01;
  return { size: line((y + here.height) / Math.hypot(1, slope * 0.55), 0.085), color: here.fall ? RED : ORANGE };
}

/** A bin fills over `seconds`, then is emptied. Its reports come faster as it fills. */
export function bin(t: number, seconds: number) {
  const at = fract(t / seconds);
  const inCycle = at * seconds;
  const slow = 0.5;
  const fast = 2.5;
  return {
    level: at < 0.94 ? at / 0.94 : (1 - at) / 0.06,
    /** How many reports have been sent since it was last emptied. */
    reports: slow * inCycle + ((fast - slow) * inCycle * inCycle) / (2 * seconds),
  };
}

function bins(x: number, y: number, t: number): Dot {
  const right = x > 0;
  const cx = x - (right ? 0.48 : -0.48);
  const { level, reports } = right ? bin(t + 4.4, 8) : bin(t + 3, 12);
  const top = -0.06;
  const bottom = 0.86;
  const half = 0.36 - 0.07 * ((y - top) / (bottom - top));
  const side = Math.abs(cx) - half;
  const isBody = y > top && y < bottom + 0.04;
  const wall: Dot = { size: isBody && side < 0.05 ? 0.85 * Math.max(line(side, 0.06), line(y - bottom, 0.06)) : 0, color: CREAM };
  const lid: Dot = { size: within(cx, 0.42) > 0 ? 0.85 * line(y - top + 0.07, 0.06) : 0, color: CREAM };
  const surface = bottom - 0.06 - level * 0.76 + 0.018 * Math.sin(cx * 13 + t * 2.4);
  const isFilled = side < -0.07 && y > surface && y < bottom - 0.05;
  const filling: Dot = { size: isFilled ? 0.78 : 0, color: level > 0.74 ? RED : ORANGE };
  // The reports travel up an arch to the laptop that collects them.
  const arch = { x: Math.abs(x) / 0.48, y: (-0.2 - y) / 0.52 };
  const along = Math.atan2(arch.y, arch.x) / (Math.PI / 2);
  const isOnArch = arch.y > 0 && along < 0.74;
  const report: Dot = {
    size: isOnArch ? line(Math.hypot(arch.x, arch.y) - 1, 0.13) * line(fract(along * 2.2 - reports) - 0.5, 0.36) : 0,
    color: BLUE,
  };
  const screen = Math.max(Math.abs(x) - 0.2, Math.abs(y + 0.74) - 0.15);
  const glow = 0.45 + 0.2 * Math.sin(t * 3 + y * 20);
  const laptop: Dot = screen < 0 ? { size: screen > -0.05 ? 0.85 : glow, color: screen > -0.05 ? CREAM : BLUE } : { size: within(x, 0.29) > 0 ? 0.85 * line(y + 0.53, 0.05) : 0, color: CREAM };
  return biggest(wall, lid, filling, report, laptop);
}

function dumbbellAt(x: number, y: number, t: number): Dot {
  const lift = Math.sin(t * 1.9);
  const angle = -0.42 + 0.3 * lift;
  const dy = y + 0.16 * lift;
  const along = x * Math.cos(angle) + dy * Math.sin(angle);
  const across = dy * Math.cos(angle) - x * Math.sin(angle);
  const box = (at: number, halfLength: number, halfWidth: number) => within(Math.abs(along) - at, halfLength) > 0 && within(across, halfWidth) > 0;
  if (box(0.5, 0.085, 0.42)) return { size: 0.9, color: ORANGE };
  if (box(0.7, 0.075, 0.28)) return { size: 0.9, color: RED };
  if (within(along, 0.9) > 0 && within(across, 0.055) > 0) return { size: 0.8, color: CREAM };
  return NONE;
}

function dumbbell(x: number, y: number, t: number): Dot {
  const now = dumbbellAt(x, y, t);
  // Where it has just been, as a smaller blue shadow.
  return now.size ? now : { size: 0.46 * Math.sign(dumbbellAt(x, y, t - 0.34).size), color: BLUE };
}

function rings(x: number, y: number, t: number): Dot {
  const cy = y - 0.14;
  const shine = (cx: number, turn: number) => 0.62 + 0.36 * Math.max(0, Math.cos(Math.atan2(cy, cx) - turn));
  const left = Math.hypot(x + 0.31, cy) - 0.52;
  const right = Math.hypot(x - 0.31, cy) - 0.52;
  const twinkle = 0.5 + 0.5 * Math.sin(t * 3.1);
  const gem = Math.abs(x - 0.31) + Math.abs(cy + 0.7);
  if (gem < 0.2) return { size: 0.66 + 0.3 * twinkle, color: BLUE };
  const ray = Math.min(Math.abs(x - 0.31), Math.abs(cy + 0.7));
  if (gem < 0.24 + 0.16 * twinkle && ray < 0.03) return { size: 0.4 * twinkle, color: CREAM };
  // Each ring passes over the other once, with a gap where it does.
  const [over, under] = cy < 0 ? [left, right] : [right, left];
  const isLeft = (ring: number) => ring === left;
  const paint = (ring: number): Dot => ({ size: line(ring, 0.1) * shine(isLeft(ring) ? x + 0.31 : x - 0.31, isLeft(ring) ? t * 1.4 : -t * 1.4), color: isLeft(ring) ? CREAM : ORANGE });
  if (Math.abs(over) < 0.1) return paint(over);
  return Math.abs(over) < 0.17 ? NONE : paint(under);
}

export const dotPictures: Record<DotPictureName, (x: number, y: number, t: number) => Dot> = { watch, bins, dumbbell, rings };
