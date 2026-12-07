import type React from 'react';
import { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import { MV_HEIGHT, MV_WIDTH, clamp01, mulberry32 } from '../../lib/timeline.ts';
import { PALETTE } from '../../theme/palette.ts';
import type { ParticlePreset } from '../../types/mv.ts';

interface ParticleCanvasProps {
  preset: ParticlePreset;
  frame: number;
  localFrame: number;
  energy: number;
  beatImpulse: number;
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  preset,
  frame,
  localFrame,
  energy,
  beatImpulse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, MV_WIDTH, MV_HEIGHT);
    if (preset === 'none') return;

    const e = clamp01(energy);
    const b = clamp01(beatImpulse);
    const t = frame / 60;

    if (preset === 'floating-dust') {
      const rand = mulberry32(1042);
      const count = 42;
      for (let i = 0; i < count; i++) {
        const x0 = rand() * MV_WIDTH;
        const y0 = rand() * MV_HEIGHT;
        const vx = (rand() - 0.5) * 18;
        const vy = -10 - rand() * 18;
        const r = 2.0 + rand() * 4.0;
        const phase = rand() * Math.PI * 2;
        const x = ((x0 + vx * t + Math.sin(t * 1.4 + phase) * 16) % MV_WIDTH + MV_WIDTH) % MV_WIDTH;
        const y = ((y0 + vy * t) % MV_HEIGHT + MV_HEIGHT) % MV_HEIGHT;
        const alpha = (0.18 + 0.25 * Math.sin(t * 2 + phase) + 0.18 * e) * 0.7;
        ctx.fillStyle = i % 2 === 0 ? `rgba(88, 196, 255, ${alpha.toFixed(3)})` : `rgba(255, 176, 103, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (preset === 'sparkle-burst') {
      const rand = mulberry32(2089);
      const count = 28;
      for (let i = 0; i < count; i++) {
        const cx = rand() * MV_WIDTH;
        const cy = rand() * MV_HEIGHT;
        const size = (8 + rand() * 14) * (0.75 + 0.45 * b);
        const phase = rand() * Math.PI * 2;
        const pulse = 0.5 + 0.5 * Math.sin(t * 5.2 + phase);
        const x = cx + Math.sin(t * 1.6 + phase) * 20;
        const y = cy + Math.cos(t * 1.3 + phase) * 16;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(phase + t * 0.7);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(29, 120, 216, ${(0.28 + 0.45 * pulse).toFixed(3)})`
          : `rgba(247, 147, 30, ${(0.30 + 0.45 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.25, -size * 0.25);
        ctx.lineTo(size, 0);
        ctx.lineTo(size * 0.25, size * 0.25);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.25, size * 0.25);
        ctx.lineTo(-size, 0);
        ctx.lineTo(-size * 0.25, -size * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    if (preset === 'boundary-shatter') {
      const rand = mulberry32(4501);
      const localT = Math.max(0, (localFrame - 38) / 60);
      const shardCount = 34;
      for (let i = 0; i < shardCount; i++) {
        const y0 = rand() * MV_HEIGHT;
        const dir = rand() < 0.5 ? -1 : 1;
        const speed = 180 + rand() * 520;
        const vy = (rand() - 0.5) * 280;
        const rot = (rand() - 0.5) * 8 * localT + rand() * Math.PI;
        const size = 14 + rand() * 34;
        const x = MV_WIDTH * 0.5 + dir * speed * localT;
        const y = y0 + vy * localT + 140 * localT * localT;
        const alpha = Math.max(0, 1 - localT * 0.55);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = dir < 0
          ? `rgba(88, 196, 255, ${(0.65 * alpha).toFixed(3)})`
          : `rgba(255, 176, 103, ${(0.65 * alpha).toFixed(3)})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.8 * alpha).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-size, -size * 0.4);
        ctx.lineTo(size * 0.6, -size * 0.7);
        ctx.lineTo(size * 0.8, size * 0.5);
        ctx.lineTo(-size * 0.4, size * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // pages-and-bubbles (jp-053 / jp-055)
    const rand = mulberry32(5510);
    const pageCount = 16;
    for (let i = 0; i < pageCount; i++) {
      const x0 = rand() * MV_WIDTH;
      const y0 = rand() * MV_HEIGHT;
      const vx = -45 - rand() * 75;
      const vy = 55 + rand() * 90;
      const x = ((x0 + vx * t) % (MV_WIDTH + 160) + MV_WIDTH + 160) % (MV_WIDTH + 160) - 80;
      const y = ((y0 + vy * t) % (MV_HEIGHT + 160) + MV_HEIGHT + 160) % (MV_HEIGHT + 160) - 80;
      const flutter = Math.sin(t * 3.4 + i) * 0.45;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(flutter + i * 0.5);
      ctx.scale(1, 0.65 + 0.3 * Math.cos(t * 4.1 + i));
      ctx.fillStyle = 'rgba(255, 251, 244, 0.82)';
      ctx.strokeStyle = 'rgba(232, 122, 53, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-20, -14, 40, 28);
      ctx.strokeRect(-20, -14, 40, 28);
      ctx.restore();
    }

    const bubbleCount = 30;
    for (let i = 0; i < bubbleCount; i++) {
      const x0 = rand() * MV_WIDTH;
      const y0 = rand() * MV_HEIGHT;
      const vy = -35 - rand() * 80;
      const r = 10 + rand() * 28;
      const x = x0 + Math.sin(t * 2.1 + i) * 28;
      const y = ((y0 + vy * t) % (MV_HEIGHT + 100) + MV_HEIGHT + 100) % (MV_HEIGHT + 100) - 50;
      ctx.save();
      ctx.strokeStyle = `rgba(88, 196, 255, ${(0.35 + 0.25 * b).toFixed(3)})`;
      ctx.fillStyle = `rgba(233, 245, 255, ${(0.14 + 0.10 * e).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }, [preset, frame, localFrame, energy, beatImpulse]);

  if (preset === 'none') return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <canvas
        ref={canvasRef}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </AbsoluteFill>
  );
};
