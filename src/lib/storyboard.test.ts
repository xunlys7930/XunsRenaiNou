import assert from 'node:assert/strict';
import test from 'node:test';
import { CLIMAX_SLICE_DURATION, SHOT_MANIFEST } from './storyboard.ts';
import { MV_DURATION_FRAMES, getShotAtFrame } from './timeline.ts';
import type { ActId } from '../types/mv.ts';

test('SHOT_MANIFEST covers 0..MV_DURATION_FRAMES with zero gaps and zero overlaps', () => {
  assert.ok(SHOT_MANIFEST.length >= 45);
  assert.equal(SHOT_MANIFEST[0].startFrame, 0);
  assert.equal(SHOT_MANIFEST[SHOT_MANIFEST.length - 1].endFrame, MV_DURATION_FRAMES);

  for (let i = 0; i < SHOT_MANIFEST.length; i++) {
    const shot = SHOT_MANIFEST[i];
    assert.ok(shot.endFrame > shot.startFrame, `Shot ${shot.id} has non-positive duration`);
    if (i > 0) {
      assert.equal(
        shot.startFrame,
        SHOT_MANIFEST[i - 1].endFrame,
        `Gap or overlap before ${shot.id}`
      );
    }
  }
});

test('SHOT_MANIFEST covers all 9 act stages and exactly 2 active Gemini Omni slots', () => {
  const expectedActs: ActId[] = [
    'intro',
    'title-card',
    'verse-a1',
    'pre-chorus-b1',
    'chorus-1',
    'interlude-mime',
    'verse-a2-fast',
    'bridge-climax',
    'outro-endcard',
  ];
  const presentActs = new Set(SHOT_MANIFEST.map((s) => s.act));
  for (const act of expectedActs) {
    assert.ok(presentActs.has(act), `Missing act ${act}`);
  }

  const omniSlots = SHOT_MANIFEST.filter((s) => s.isOmniSlot);
  assert.equal(omniSlots.length, 2);
  assert.deepEqual(
    omniSlots.map((s) => s.id),
    ['jp-004', 'jp-053']
  );

  const jp045 = SHOT_MANIFEST.find((s) => s.id === 'jp-045');
  assert.ok(jp045);
  assert.equal(jp045.isOmniSlot, false);
  assert.deepEqual(jp045.framePaths, ['assets/shots/jp-045.png', 'assets/shots/jp-045-b.png']);
});

test('getShotAtFrame resolves start, middle, and climax boundaries accurately', () => {
  assert.equal(getShotAtFrame(0, SHOT_MANIFEST)?.id, 'jp-001-a');
  assert.equal(getShotAtFrame(Math.round(150.0 * 60), SHOT_MANIFEST)?.id, 'jp-053');
  assert.equal(getShotAtFrame(MV_DURATION_FRAMES - 1, SHOT_MANIFEST)?.id, 'outro-endcard');
  assert.ok(CLIMAX_SLICE_DURATION > 1500);
});

test('SHOT_MANIFEST tegaki framePaths and blendMode invariants hold', () => {
  const diffFrames = new Set<string>();
  const primaryAssets = new Set(SHOT_MANIFEST.map((s) => s.assetPath));

  for (const shot of SHOT_MANIFEST) {
    if (shot.transparentLayer) {
      assert.notEqual(
        shot.blendMode,
        'multiply',
        `Transparent cutout shot ${shot.id} must never use multiply blendMode`
      );
    }
    if (shot.framePaths) {
      assert.equal(
        shot.framePaths[0],
        shot.assetPath,
        `Shot ${shot.id} framePaths[0] must equal assetPath`
      );
      const unique = new Set(shot.framePaths);
      assert.equal(
        unique.size,
        shot.framePaths.length,
        `Shot ${shot.id} has duplicate framePaths`
      );
      assert.ok(shot.transitionIn, `Shot ${shot.id} missing transitionIn`);
      assert.ok(shot.frameStyle, `Shot ${shot.id} missing frameStyle`);
      for (const fp of shot.framePaths) {
        assert.ok(
          fp.startsWith('assets/shots/'),
          `Shot ${shot.id} framePath ${fp} must start with assets/shots/`
        );
        if (!primaryAssets.has(fp)) {
          diffFrames.add(fp);
        }
      }
    }
    assert.ok(shot.transitionIn, `Shot ${shot.id} missing transitionIn`);
    assert.ok(shot.frameStyle, `Shot ${shot.id} missing frameStyle`);
  }

  assert.equal(diffFrames.size, 22);
});
