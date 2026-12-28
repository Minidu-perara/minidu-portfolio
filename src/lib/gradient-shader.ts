/** Shared by every gradient: colours blended in OKLab, so the middle stays bright. */
export const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";

export const COMMON = /* glsl */ `
precision highp float;
uniform vec2 uRes;    // canvas size in device pixels
uniform float uPx;    // device pixels per CSS pixel
uniform float uTime;  // seconds
uniform vec3 uList[6]; // the colour list, already in OKLab

vec3 pick(float t) {
  t = clamp(t, 0., 1.) * 5.;
  vec3 c = mix(uList[0], uList[1], clamp(t, 0., 1.));
  c = mix(c, uList[2], clamp(t - 1., 0., 1.));
  c = mix(c, uList[3], clamp(t - 2., 0., 1.));
  c = mix(c, uList[4], clamp(t - 3., 0., 1.));
  return mix(c, uList[5], clamp(t - 4., 0., 1.));
}
vec3 stop(float i) { return pick(i / 5.); }
vec3 toRgb(vec3 c) {
  float l = c.x + .3963377774 * c.y + .2158037573 * c.z;
  float m = c.x - .1055613458 * c.y - .0638541728 * c.z;
  float s = c.x - .0894841775 * c.y - 1.2914855480 * c.z;
  l *= l * l; m *= m * m; s *= s * s;
  vec3 rgb = vec3(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
                 -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
                 -.0041960863 * l - .7034186147 * m + 1.7076147010 * s);
  rgb = clamp(rgb, 0., 1.);
  return mix(12.92 * rgb, 1.055 * pow(rgb, vec3(1. / 2.4)) - .055, step(.0031308, rgb));
}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
/** Noise too faint to see, so the dark parts show no stripes. */
vec3 finish(vec3 lab) { return toRgb(lab) + (hash(gl_FragCoord.xy) - .5) / 255.; }
/** Position with the origin at the top left, in screen heights. */
vec2 place() { return vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes.y; }
`;

/**
 * A glow rising from below, printed as halftone. `radial` gives each point its
 * place in the colour list; each colour then grows as dots over the one before.
 */
export const HALFTONE_WAVES = /* glsl */ `
float radial(vec2 p) {
  float aspect = uRes.x / uRes.y;
  vec2 from = vec2(aspect * .5 + min(aspect * .12, .16), 1.12);
  vec2 d = p - from; d.x *= mix(1.5, .8, clamp((aspect - .5) / 1., 0., 1.));
  // Its edge sways while waves run outward through it.
  float r = length(d) + .05 * sin(d.x * 3.4 + uTime * 1.1) + .018 * sin(d.x * 8. - uTime * 1.7);
  float wave = .075 * sin(r * 11. - uTime * 2.4) * smoothstep(.3, .5, r);
  // Wide screens set white type over the outer band, so blue holds more of it there.
  float hold = mix(1., 1.8, smoothstep(.95, 1.3, aspect));
  return pow(clamp(1. - (r - .3) / .66 + wave, 0., 1.), hold);
}
void main() {
  vec2 p = place();
  float size = 15. * uPx / uRes.y;
  mat2 turn = mat2(.8660, .5, -.5, .8660);
  vec2 g = turn * p / size, base = floor(g - .5);
  float level = 0.;
  // A dot reaches .76 of a cell, so only the four nearest can touch this point.
  for (int y = 0; y <= 1; y++) for (int x = 0; x <= 1; x++) {
    vec2 c = base + vec2(float(x), float(y)) + .5;
    float t = radial(c * turn * size) * 5.;
    float k = floor(t), grow = fract(t);
    // A full dot of this colour, and the next colour growing on top of it.
    float away = length(g - c);
    float on = 1. - smoothstep(-.06, .06, away - grow * .82 + .06);
    float full = 1. - smoothstep(-.06, .06, away - .76);
    level = max(level, k - 1. + full + on);
  }
  float k = floor(level);
  gl_FragColor = vec4(finish(mix(stop(k), stop(min(k + 1., 5.)), fract(level))), 1.);
}`;
