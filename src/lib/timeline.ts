import type { BeatPoint, FrameCurves, LyricCue, OnsetPoint, ShotSpec } from '../types/mv.ts';

export const MV_FPS = 60;
export const MV_DURATION_SEC = 188.0;
export const MV_DURATION_FRAMES = 11280; // 03:08.00 @ 60fps
export const MV_WIDTH = 1920;
export const MV_HEIGHT = 1080;

export function secToFrame(sec: number, fps = MV_FPS): number {
  return Math.round(sec * fps);
}

export function frameToSec(frame: number, fps = MV_FPS): number {
  return frame / fps;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/** Deterministic PRNG (Mulberry32) for frame-accurate stateless particle simulation. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 0..1 beat impulse decaying exponentially after the nearest preceding beat. */
export function getBeatImpulse(timeSec: number, beats: BeatPoint[], decaySec = 0.22): number {
  if (beats.length === 0 || decaySec <= 0) return 0;
  let lo = 0;
  let hi = beats.length - 1;
  let bestIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (beats[mid].timeSec <= timeSec) {
      bestIdx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (bestIdx < 0) return 0;
  const dt = timeSec - beats[bestIdx].timeSec;
  if (dt < 0 || dt > decaySec * 3) return 0;
  const weight = beats[bestIdx].isDownbeat ? 1.0 : 0.72;
  return clamp01(Math.exp(-dt / decaySec) * weight * (0.55 + 0.45 * beats[bestIdx].strength));
}

/** Smooth 0..1 onset impulse (kick/snare) decaying after the latest onset. */
export function getOnsetImpulse(timeSec: number, onsets: OnsetPoint[], decaySec = 0.14): number {
  if (onsets.length === 0 || decaySec <= 0) return 0;
  let lo = 0;
  let hi = onsets.length - 1;
  let bestIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (onsets[mid].timeSec <= timeSec) {
      bestIdx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (bestIdx < 0) return 0;
  const dt = timeSec - onsets[bestIdx].timeSec;
  if (dt < 0 || dt > decaySec * 3) return 0;
  return clamp01(Math.exp(-dt / decaySec) * onsets[bestIdx].strength);
}

export type FrameCurveKey =
  | 'rms'
  | 'percussive'
  | 'harmonic'
  | 'onset'
  | 'centroid'
  | 'subBass'
  | 'bass'
  | 'lowMid'
  | 'vocal'
  | 'high';

export function sampleFrameBand(
  frames: FrameCurves | null,
  frameIndex: number,
  key: FrameCurveKey,
  fallback = 0.35
): number {
  if (!frames || frames.frameCount <= 0) return clamp01(fallback);
  const idx = Math.max(0, Math.min(frames.frameCount - 1, Math.floor(frameIndex)));
  const arr =
    key === 'subBass' || key === 'bass' || key === 'lowMid' || key === 'vocal' || key === 'high'
      ? frames.bands[key]
      : frames[key];
  if (!arr || idx >= arr.length) return clamp01(fallback);
  return clamp01(arr[idx]);
}

export function findActiveCue(timeSec: number, cues: LyricCue[]): LyricCue | null {
  for (const cue of cues) {
    const start = Math.min(cue.startSec, cue.vocalStartSec);
    const end = Math.max(cue.endSec, cue.vocalEndSec);
    if (timeSec >= start && timeSec <= end) {
      return cue;
    }
  }
  return null;
}

export interface DisplayCueMatch {
  cue: LyricCue;
  effectiveStartSec: number;
  effectiveEndSec: number;
}

/**
 * Resolve the active subtitle cue, safely extending ultra-short (<1.3s) cues
 * by up to 0.24s when there is clear gap before the next cue so mobile viewers
 * never miss brief punchlines while keeping pure instrumental sections blank.
 */
export function findDisplayCue(timeSec: number, cues: LyricCue[]): DisplayCueMatch | null {
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const start = Math.min(cue.startSec, cue.vocalStartSec);
    const end = Math.max(cue.endSec, cue.vocalEndSec);
    const origDur = end - start;
    const nextCue = i + 1 < cues.length ? cues[i + 1] : null;
    const nextStart = nextCue ? Math.min(nextCue.startSec, nextCue.vocalStartSec) : Infinity;

    const maxExtra = origDur < 1.3 ? 0.24 : 0;
    const safeExtra = Number.isFinite(nextStart)
      ? Math.min(maxExtra, Math.max(0, nextStart - end - 0.06))
      : Math.min(maxExtra, 0.22);
    const effectiveEndSec = end + safeExtra;

    if (timeSec >= start && timeSec <= effectiveEndSec) {
      return { cue, effectiveStartSec: start, effectiveEndSec };
    }
  }
  return null;
}

export function getShotAtFrame(frame: number, shots: ShotSpec[]): ShotSpec | null {
  if (shots.length === 0) return null;
  let lo = 0;
  let hi = shots.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const shot = shots[mid];
    if (frame < shot.startFrame) {
      hi = mid - 1;
    } else if (frame >= shot.endFrame) {
      lo = mid + 1;
    } else {
      return shot;
    }
  }
  return shots[shots.length - 1];
}
