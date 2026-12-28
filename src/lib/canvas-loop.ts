export type CanvasFrame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Time since the page opened, in seconds. */
  now: number;
  /** In canvas pixels, far outside when there is no pointer. */
  pointer: { x: number; y: number };
};

/**
 * Draws a canvas at screen resolution on every frame it is on screen. With
 * reduced motion it draws only when its size changes or `redraw` is called.
 */
export function runCanvas(canvas: HTMLCanvasElement, draw: (frame: CanvasFrame) => void) {
  const context = canvas.getContext("2d");
  if (!context) return { redraw: () => {}, stop: () => {} };
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -1e4, y: -1e4 };
  let frame = 0;

  const redraw = () => {
    if (!canvas.width || !canvas.height) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    draw({ context, width: canvas.width, height: canvas.height, now: performance.now() / 1000, pointer });
  };
  const loop = () => {
    frame = requestAnimationFrame(loop);
    redraw();
  };
  const resize = new ResizeObserver(() => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    redraw();
  });
  const watch = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry!.isIntersecting && !isStill) loop();
  });
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const scale = canvas.width / box.width;
    pointer.x = (event.clientX - box.left) * scale;
    pointer.y = (event.clientY - box.top) * scale;
  };
  const leave = () => (pointer.x = -1e4);
  resize.observe(canvas);
  watch.observe(canvas);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);

  const stop = () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    watch.disconnect();
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", leave);
  };
  return { redraw, stop };
}
