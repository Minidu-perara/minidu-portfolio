/**
 * Geometry for the Life OS day chart: smooth curves above and below a centre
 * line, on one scale, that can also be read at any moment between the points.
 */

const WIDTH = 1200;
const HEIGHT = 400;
const PAD = 12;
/** Keeps a quiet hour from sitting exactly on the centre line. */
const GAP = 4;

const round = (value: number) => Math.round(value * 100) / 100;

/** Catmull-Rom slope at each point, kept level at the two ends. */
const slopes = (values: number[]) => values.map((_, i) => ((values[i + 1] ?? values[i]!) - (values[i - 1] ?? values[i]!)) / 2);

function curve(values: number[], toHeight: (value: number) => number, middle: number) {
  const steps = values.length - 1;
  const slope = slopes(values);
  const x = (i: number) => round((i / steps) * WIDTH);
  const y = (value: number) => round(toHeight(value));

  let line = `M0 ${y(values[0]!)}`;
  for (let i = 0; i < steps; i++) {
    // Handles a third of the way along make x run evenly, which valueAt relies on.
    line += `C${x(i + 1 / 3)} ${y(values[i]! + slope[i]! / 3)} ${x(i + 2 / 3)} ${y(values[i + 1]! - slope[i + 1]! / 3)} ${x(i + 1)} ${y(values[i + 1]!)}`;
  }

  /** The value at a point in the day, from 0 (midnight) to 1 (midnight). */
  const valueAt = (at: number) => {
    const place = Math.min(1, Math.max(0, at)) * steps;
    const i = Math.min(steps - 1, Math.floor(place));
    const t = place - i;
    const [a, b] = [values[i]!, values[i + 1]!];
    const value = a * (2 * t ** 3 - 3 * t ** 2 + 1) + slope[i]! * (t ** 3 - 2 * t ** 2 + t) + b * (3 * t ** 2 - 2 * t ** 3) + slope[i + 1]! * (t ** 3 - t ** 2);
    return Math.max(0, value);
  };

  return { width: WIDTH, height: HEIGHT, line, area: `${line}L${WIDTH} ${middle}L0 ${middle}Z`, valueAt, heightAt: (at: number) => toHeight(valueAt(at)) };
}

export function dayShape(above: number[][], below: number[][]) {
  const [up, down] = [Math.max(1, ...above.flat()), Math.max(1, ...below.flat())];
  const middle = round(PAD + ((HEIGHT - 2 * PAD) * up) / (up + down));
  const unit = (middle - PAD - GAP) / up;
  return {
    middle,
    above: above.map((values) => curve(values, (value) => middle - GAP - value * unit, middle)),
    below: below.map((values) => curve(values, (value) => middle + GAP + value * unit, middle)),
  };
}
