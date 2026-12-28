/**
 * Geometry for the strand chart: one band enters on the left and fans out
 * into strands. Each strand is as thick as its share of the total.
 */

/** Empty space between two strands at the open end, as a share of the height. */
const GAP = 0.14;

export type Strand = { start: number; end: number; thickness: number };

export const toShares = (values: readonly number[]) => {
  const total = values.reduce((sum, value) => sum + value, 0);
  return values.map((value) => (total ? value / total : 1 / values.length));
};

/** Centre lines and thickness as shares of the height, top to bottom. */
export function strands(shares: readonly number[]): Strand[] {
  const gaps = GAP * (shares.length - 1);
  let above = 0;
  return shares.map((share, i) => {
    const thickness = share * (1 - gaps);
    const middle = above + thickness / 2;
    above += thickness;
    return { start: gaps / 2 + middle, end: i * GAP + middle, thickness };
  });
}

/** A point on a strand: t runs from the band to the open end, lane from its top edge (0) to its bottom edge (1). */
export function pointOn({ start, end, thickness }: Strand, t: number, lane: number) {
  return {
    x: 1.5 * t * (1 - t) + t ** 3,
    y: start + (end - start) * (3 * t ** 2 - 2 * t ** 3) + (lane - 0.5) * thickness,
  };
}

/** The outline of a strand, for SVG or Path2D. */
export function strandPath({ start, end, thickness }: Strand, width: number, height: number) {
  const x = (at: number) => (at * width).toFixed(2);
  const y = (at: number) => (at * height).toFixed(2);
  const [half, far] = [thickness / 2, x(1)];
  return (
    `M0 ${y(start - half)}C${x(0.5)} ${y(start - half)} ${x(0.5)} ${y(end - half)} ${far} ${y(end - half)}` +
    `V${y(end + half)}C${x(0.5)} ${y(end + half)} ${x(0.5)} ${y(start + half)} 0 ${y(start + half)}Z`
  );
}
