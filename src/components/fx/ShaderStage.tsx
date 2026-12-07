import type React from 'react';
import { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import { BASIC_VERTEX_SHADER, getFragmentShader } from '../../lib/shaders.ts';
import { MV_HEIGHT, MV_WIDTH, clamp01 } from '../../lib/timeline.ts';
import { PALETTE } from '../../theme/palette.ts';
import type { ShaderPreset } from '../../types/mv.ts';

interface ShaderStageProps {
  preset: ShaderPreset;
  timeSec: number;
  energy: number;
  beatImpulse: number;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const COLOR_A = hexToRgbNorm(PALETTE.fishBlue);
const COLOR_B = hexToRgbNorm(PALETTE.claudeOrange);

function renderCanvas2DFallback(
  ctx: CanvasRenderingContext2D,
  preset: Exclude<ShaderPreset, 'none'>,
  timeSec: number,
  energy: number,
  beat: number
): void {
  const w = MV_WIDTH;
  const h = MV_HEIGHT;
  ctx.clearRect(0, 0, w, h);

  if (preset === 'paper-warm') {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 180, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, '#FBF8F3');
    grad.addColorStop(1, '#EFE7DC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = `rgba(29, 120, 216, ${(0.05 + 0.05 * beat).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(w * 0.22, h * 0.48, 360, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(232, 122, 53, ${(0.05 + 0.05 * energy).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.48, 360, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (preset === 'dusk-bloom') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#2E3870');
    grad.addColorStop(0.55, PALETTE.duskViolet);
    grad.addColorStop(1, '#FFA882');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, 560);
    glow.addColorStop(0, `rgba(255, 224, 196, ${(0.3 + 0.25 * beat).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 224, 196, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // halftone-pop or speedlines-impact
  const bgGrad = ctx.createLinearGradient(0, 0, w, 0);
  bgGrad.addColorStop(0, '#F0F7FF');
  bgGrad.addColorStop(1, '#FFF4EB');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  if (preset === 'halftone-pop') {
    const step = 48;
    const shift = (timeSec * 36) % step;
    const r = 6 + 6 * beat + 3 * energy;
    for (let y = -step; y < h + step; y += step) {
      for (let x = -step; x < w + step; x += step) {
        const px = x + shift;
        ctx.fillStyle = px < w * 0.5 ? 'rgba(29, 120, 216, 0.20)' : 'rgba(232, 122, 53, 0.20)';
        ctx.beginPath();
        ctx.arc(px, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rays = 64;
    const stepFrame = Math.floor(timeSec * 12);
    ctx.lineWidth = 3;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + (stepFrame % 3) * 0.03;
      const inner = 260 + ((i * 37 + stepFrame * 19) % 140);
      ctx.strokeStyle =
        Math.cos(ang) < 0
          ? `rgba(29, 120, 216, ${(0.25 + 0.25 * beat).toFixed(3)})`
          : `rgba(232, 122, 53, ${(0.25 + 0.25 * beat).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * 1200, cy + Math.sin(ang) * 1200);
      ctx.stroke();
    }
  }
}

export const ShaderStage: React.FC<ShaderStageProps> = ({ preset, timeSec, energy, beatImpulse }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glCacheRef = useRef<{
    gl: WebGLRenderingContext;
    programs: Partial<Record<Exclude<ShaderPreset, 'none'>, WebGLProgram>>;
    buffer: WebGLBuffer | null;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || preset === 'none') return;

    const e = clamp01(energy);
    const b = clamp01(beatImpulse);

    if (!glCacheRef.current) {
      const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (gl) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        glCacheRef.current = { gl, programs: {}, buffer: buf };
      }
    }

    const cache = glCacheRef.current;
    if (!cache) {
      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        renderCanvas2DFallback(ctx2d, preset, timeSec, e, b);
      }
      return;
    }

    const { gl, programs, buffer } = cache;
    let prog = programs[preset];
    if (!prog) {
      const compile = (type: number, src: string): WebGLShader | null => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };
      const vs = compile(gl.VERTEX_SHADER, BASIC_VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, getFragmentShader(preset));
      if (vs && fs) {
        const created = gl.createProgram();
        if (created) {
          gl.attachShader(created, vs);
          gl.attachShader(created, fs);
          gl.linkProgram(created);
          if (gl.getProgramParameter(created, gl.LINK_STATUS)) {
            prog = created;
            programs[preset] = created;
          } else {
            gl.deleteProgram(created);
          }
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }

    if (!prog) return;
    gl.viewport(0, 0, MV_WIDTH, MV_HEIGHT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    const posLoc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(gl.getUniformLocation(prog, 'u_resolution'), MV_WIDTH, MV_HEIGHT);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), timeSec);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_energy'), e);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_beat'), b);
    gl.uniform3fv(gl.getUniformLocation(prog, 'u_colorA'), COLOR_A);
    gl.uniform3fv(gl.getUniformLocation(prog, 'u_colorB'), COLOR_B);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, [preset, timeSec, energy, beatImpulse]);

  if (preset === 'none') {
    return <AbsoluteFill style={{ backgroundColor: PALETTE.paperWarm }} />;
  }

  return (
    <AbsoluteFill>
      <canvas
        ref={canvasRef}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </AbsoluteFill>
  );
};
