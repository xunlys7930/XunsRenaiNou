import type { ShaderPreset } from '../types/mv.ts';

export const BASIC_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const PAPER_WARM_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_energy;
uniform float u_beat;
uniform vec3 u_colorA;
uniform vec3 u_colorB;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = v_uv;
  vec2 aspectUv = vec2((uv.x - 0.5) * (u_resolution.x / u_resolution.y), uv.y - 0.5);
  float dist = length(aspectUv);

  vec3 base = mix(vec3(0.985, 0.968, 0.945), vec3(0.945, 0.915, 0.875), smoothstep(0.15, 0.95, dist));
  float glowLeft = exp(-3.5 * length(uv - vec2(0.22, 0.45))) * (0.08 + 0.08 * u_beat);
  float glowRight = exp(-3.5 * length(uv - vec2(0.78, 0.45))) * (0.08 + 0.08 * u_energy);
  base = mix(base, u_colorA, glowLeft);
  base = mix(base, u_colorB, glowRight);

  float grain = (hash21(floor(uv * u_resolution * 0.45)) - 0.5) * 0.032;
  float fibers = sin(uv.y * 190.0 + sin(uv.x * 24.0) * 1.4) * 0.008;
  vec3 col = clamp(base + grain + fibers, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

const HALFTONE_POP_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_energy;
uniform float u_beat;
uniform vec3 u_colorA;
uniform vec3 u_colorB;

void main() {
  vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
  vec2 p = (v_uv - 0.5) * aspect;

  // Gentle scrolling diagonal comic halftone grid
  float angle = 0.35;
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 rp = rot * p * 18.0 + vec2(u_time * 1.2, -u_time * 0.7);
  vec2 cell = fract(rp) - 0.5;
  float d = length(cell);

  float radius = 0.14 + 0.14 * u_beat + 0.08 * u_energy;
  float dotMask = 1.0 - smoothstep(radius - 0.04, radius + 0.04, d);

  float sideMix = smoothstep(-0.35, 0.35, p.x + 0.12 * sin(u_time * 2.2));
  vec3 bg = mix(vec3(0.95, 0.98, 1.0), vec3(1.0, 0.96, 0.92), sideMix);
  vec3 dotCol = mix(u_colorA, u_colorB, sideMix);
  vec3 col = mix(bg, mix(bg, dotCol, 0.32 + 0.18 * u_energy), dotMask);

  // Subtle vignette
  float vig = smoothstep(0.95, 0.35, length(p));
  col *= (0.92 + 0.08 * vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

const DUSK_BLOOM_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_energy;
uniform float u_beat;
uniform vec3 u_colorA;
uniform vec3 u_colorB;

void main() {
  vec2 uv = v_uv;
  float horizon = smoothstep(0.0, 1.0, uv.y);
  vec3 duskTop = vec3(0.18, 0.22, 0.44);
  vec3 duskMid = mix(u_colorA, vec3(0.62, 0.44, 0.84), 0.55);
  vec3 duskLow = mix(u_colorB, vec3(1.0, 0.68, 0.54), 0.6);

  vec3 col = mix(duskLow, duskMid, smoothstep(0.12, 0.58, horizon));
  col = mix(col, duskTop, smoothstep(0.55, 1.0, horizon));

  // Warm sun flare / bloom center
  vec2 center = vec2(0.5 + 0.03 * sin(u_time * 0.8), 0.48);
  float d = length((uv - center) * vec2(u_resolution.x / u_resolution.y, 1.0));
  float bloom = exp(-2.8 * d) * (0.28 + 0.22 * u_beat + 0.15 * u_energy);
  col += vec3(1.0, 0.84, 0.72) * bloom;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const SPEEDLINES_IMPACT_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_energy;
uniform float u_beat;
uniform vec3 u_colorA;
uniform vec3 u_colorB;

void main() {
  vec2 p = (v_uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float r = length(p);
  float ang = atan(p.y, p.x);

  float stepTime = floor(u_time * 12.0);
  float ray = sin(ang * 44.0 + stepTime * 1.7) * 0.5 + 0.5;
  float ray2 = sin(ang * 78.0 - stepTime * 2.3) * 0.5 + 0.5;
  float streaks = smoothstep(0.68, 0.96, ray * 0.6 + ray2 * 0.4) * smoothstep(0.18, 0.62, r);

  float sideMix = smoothstep(-0.3, 0.3, p.x);
  vec3 base = mix(vec3(0.96, 0.98, 1.0), vec3(1.0, 0.96, 0.93), sideMix);
  vec3 lineCol = mix(u_colorA, u_colorB, sideMix);
  vec3 col = mix(base, lineCol, streaks * (0.35 + 0.35 * u_beat + 0.2 * u_energy));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function getFragmentShader(preset: Exclude<ShaderPreset, 'none'>): string {
  switch (preset) {
    case 'paper-warm':
      return PAPER_WARM_FRAGMENT;
    case 'halftone-pop':
      return HALFTONE_POP_FRAGMENT;
    case 'dusk-bloom':
      return DUSK_BLOOM_FRAGMENT;
    case 'speedlines-impact':
      return SPEEDLINES_IMPACT_FRAGMENT;
  }
}
