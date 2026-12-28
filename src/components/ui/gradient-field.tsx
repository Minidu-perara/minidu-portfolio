"use client";

import { useEffect, useRef } from "react";
import { COMMON, HALFTONE_WAVES, VERTEX } from "@/lib/gradient-shader";

const channel = (hex: string, at: number) => {
  const value = parseInt(hex.slice(at, at + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const toOklab = (hex: string) => {
  const [r, g, b] = [channel(hex, 1), channel(hex, 3), channel(hex, 5)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};

/** The site's gradient over a still CSS version of it, which is all you see without WebGL. */
export function SiteGradient() {
  return (
    <div className="gradient-still size-full">
      <GradientField fragment={HALFTONE_WAVES} />
    </div>
  );
}

/** A moving gradient drawn by one fragment shader, in the page's --g0 to --g5 colours. Purely decorative. */
export function GradientField({ fragment }: { fragment: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, COMMON + fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const styles = getComputedStyle(canvas);
    gl.uniform3fv(uniform("uList"), [0, 1, 2, 3, 4, 5].flatMap((i) => toOklab(styles.getPropertyValue(`--g${i}`).trim())));
    const [uRes, uPx, uTime] = [uniform("uRes"), uniform("uPx"), uniform("uTime")];

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Half the frames on phones, to go easy on the battery.
    const frameGap = window.matchMedia("(hover: none)").matches ? 1000 / 31 : 0;
    let frame = 0;
    let last = 0;
    let seconds = 8;
    let visible = false;
    // Machines without a graphics card get fewer pixels rather than fewer frames.
    let quality = 1;
    let slowFrames = 0;

    const fit = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uPx, scale);
      draw();
    };
    const draw = () => {
      gl.uniform1f(uTime, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "true";
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Still covered by the opening's drawing (home/opening.tsx), which needs the frames more.
      if (now - last < frameGap || document.documentElement.dataset.opening === "draw") return;
      slowFrames = now - last > frameGap + 24 ? slowFrames + 1 : 0;
      if (slowFrames > 8 && quality > 0.5) {
        [quality, slowFrames] = [Math.max(0.5, quality * 0.7), 0];
        fit();
      }
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(fit);
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      update();
    });
    resize.observe(canvas);
    watch.observe(canvas);
    document.addEventListener("visibilitychange", update);
    calm.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", update);
      calm.removeEventListener("change", update);
    };
  }, [fragment]);

  return <canvas ref={canvasRef} aria-hidden className="gradient-field block size-full" />;
}
