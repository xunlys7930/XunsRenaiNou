import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MV_FPS,
  findActiveCue,
  frameToSec,
  getBeatImpulse,
  mulberry32,
  sampleFrameBand,
  secToFrame,
} from './timeline.ts';
import {
  ZhTranslationsSchema,
  type BeatPoint,
  type FrameCurves,
  type LyricCue,
} from '../types/mv.ts';

test('secToFrame and frameToSec roundtrip cleanly at 60fps', () => {
  assert.equal(secToFrame(1.5, MV_FPS), 90);
  assert.equal(frameToSec(90, MV_FPS), 1.5);
});

test('mulberry32 produces identical deterministic sequence for identical seed', () => {
  const a = mulberry32(12345);
  const b = mulberry32(12345);
  const seqA = [a(), a(), a(), a()];
  const seqB = [b(), b(), b(), b()];
  assert.deepEqual(seqA, seqB);
  for (const v of seqA) {
    assert.ok(v >= 0 && v < 1);
  }
});

test('getBeatImpulse peaks at beat and decays monotonically', () => {
  const beats: BeatPoint[] = [
    { index: 0, timeSec: 1.0, bar: 1, beatInBar: 1, isDownbeat: true, strength: 1.0 },
    { index: 1, timeSec: 2.0, bar: 1, beatInBar: 2, isDownbeat: false, strength: 0.8 },
  ];
  assert.equal(getBeatImpulse(0.5, beats), 0);
  const atBeat = getBeatImpulse(1.0, beats);
  const after100ms = getBeatImpulse(1.1, beats);
  const after300ms = getBeatImpulse(1.3, beats);
  assert.ok(atBeat > after100ms);
  assert.ok(after100ms > after300ms);
  assert.ok(atBeat <= 1 && after300ms >= 0);
});

test('sampleFrameBand clamps safely and falls back when null', () => {
  assert.equal(sampleFrameBand(null, 50, 'bass', 0.42), 0.42);
  const mock: FrameCurves = {
    fps: 60,
    durationSec: 0.1,
    frameCount: 3,
    rms: [0.1, 0.5, 1.4],
    percussive: [0, 0, 0],
    harmonic: [0, 0, 0],
    onset: [0, 0, 0],
    centroid: [0, 0, 0],
    bands: {
      subBass: [0, 0, 0],
      bass: [-0.2, 0.7, 0.9],
      lowMid: [0, 0, 0],
      vocal: [0, 0, 0],
      high: [0, 0, 0],
    },
  };
  assert.equal(sampleFrameBand(mock, 0, 'bass'), 0);
  assert.equal(sampleFrameBand(mock, 1, 'bass'), 0.7);
  assert.equal(sampleFrameBand(mock, 99, 'rms'), 1);
});

test('ZhTranslationsSchema parses cleanly and findActiveCue returns null during instrumental gap', () => {
  const parsed = ZhTranslationsSchema.parse({
    title: '恋爱脑',
    language: 'zh-CN',
    translations: {
      'jp-001': '转啊转着 属于两人的悸动',
    },
  });
  assert.equal(parsed.translations['jp-001'], '转啊转着 属于两人的悸动');

  const cues: LyricCue[] = [
    {
      id: 'jp-001',
      role: 'lead',
      jp: 'まわるまわる',
      startSec: 0.4,
      endSec: 3.31,
      vocalStartSec: 0.4,
      vocalEndSec: 3.31,
      words: [{ text: 'まわるまわる', startSec: 0.4, endSec: 3.31 }],
    },
  ];
  assert.equal(findActiveCue(1.5, cues)?.id, 'jp-001');
  assert.equal(findActiveCue(15.0, cues), null);
});
