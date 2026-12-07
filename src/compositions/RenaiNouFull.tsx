import type React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { KineticLyrics } from '../components/KineticLyrics.tsx';
import { ShotStage } from '../components/ShotStage.tsx';
import { ZhSubtitleBar } from '../components/ZhSubtitleBar.tsx';
import { ComicOverlays } from '../components/fx/ComicOverlays.tsx';
import { ParticleCanvas } from '../components/fx/ParticleCanvas.tsx';
import { ShaderStage } from '../components/fx/ShaderStage.tsx';
import { TegakiAtmosphere } from '../components/fx/TegakiAtmosphere.tsx';
import { POP_BLUE, POP_CREAM, POP_ORANGE, PopPaperGrainOverlay, SceneWipeOverlay } from '../components/pop/PopGraphics.tsx';
import { SHOT_MANIFEST } from '../lib/storyboard.ts';
import {
  MV_FPS,
  frameToSec,
  getBeatImpulse,
  getOnsetImpulse,
  getShotAtFrame,
  sampleFrameBand,
  secToFrame,
} from '../lib/timeline.ts';
import type { BeatPoint, RenaiNouProps } from '../types/mv.ts';
import { Act1IntroAndTitlePop } from './acts/Act1IntroAndTitlePop.tsx';
import { Act3VerseA1Pop } from './acts/Act3VerseA1Pop.tsx';
import { Act4PreChorusB1Pop } from './acts/Act4PreChorusB1Pop.tsx';
import { Act5Chorus1Pop } from './acts/Act5Chorus1Pop.tsx';

function computeBeatIndices(
  timeSec: number,
  beats: BeatPoint[],
  bpm: number
): { beatIndex: number; halfBeatIndex: number } {
  const beatDuration = 60 / Math.max(1, bpm);
  if (beats.length === 0) {
    return {
      beatIndex: Math.max(0, Math.floor(timeSec / beatDuration)),
      halfBeatIndex: Math.max(0, Math.floor(timeSec / (beatDuration * 0.5))),
    };
  }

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

  if (bestIdx < 0) {
    return { beatIndex: 0, halfBeatIndex: 0 };
  }

  const beatIndex = bestIdx + 1;
  const nextTime =
    bestIdx + 1 < beats.length ? beats[bestIdx + 1].timeSec : beats[bestIdx].timeSec + beatDuration;
  const midPoint = 0.5 * (beats[bestIdx].timeSec + nextTime);
  const halfBeatIndex = beatIndex * 2 + (timeSec >= midPoint ? 1 : 0);
  return { beatIndex, halfBeatIndex };
}

export const RenaiNouFull: React.FC<RenaiNouProps> = ({
  audioAnalysis,
  frameCurves,
  wordsTimeline,
  zhTranslations,
  showZhSubtitles = true,
  audioFile,
  availableAssets,
  sliceOffsetFrames = 0,
}) => {
  const relFrame = useCurrentFrame();
  const frame = relFrame + sliceOffsetFrames;
  const timeSec = frameToSec(frame, MV_FPS);

  const shot = getShotAtFrame(frame, SHOT_MANIFEST) ?? SHOT_MANIFEST[0];
  const localFrame = Math.max(0, frame - shot.startFrame);

  const beatImpulse = getBeatImpulse(timeSec, audioAnalysis.beats);
  const kickImpulse = getOnsetImpulse(timeSec, audioAnalysis.kickOnsets);
  const { beatIndex, halfBeatIndex } = computeBeatIndices(
    timeSec,
    audioAnalysis.beats,
    audioAnalysis.bpm
  );
  const rmsEnergy = sampleFrameBand(frameCurves, frame, 'rms', shot.energyBias ?? 0.45);
  const bassEnergy = sampleFrameBand(frameCurves, frame, 'bass', shot.energyBias ?? 0.4);
  const effectiveEnergy = Math.min(1, 0.65 * rmsEnergy + 0.35 * bassEnergy);
  const beatFlip = Math.floor((timeSec * audioAnalysis.bpm) / 60);

  if (timeSec < 82.1) {
    const actIdx =
      timeSec >= 57.3 ? 3 : timeSec >= 37.19 ? 2 : timeSec >= 18.85 ? 1 : 0;
    const actStartSec = [0, 18.85, 37.19, 57.3][actIdx];
    const actSf = Math.max(0, frame - secToFrame(actStartSec));

    return (
      <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
        {audioFile && <Audio src={staticFile(audioFile)} startFrom={sliceOffsetFrames} />}

        {actIdx === 0 && (
          <Act1IntroAndTitlePop
            absFrame={frame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            kickImpulse={kickImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {actIdx === 1 && (
          <Act3VerseA1Pop
            absFrame={frame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
        {actIdx === 2 && (
          <Act4PreChorusB1Pop
            absFrame={frame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {actIdx === 3 && (
          <Act5Chorus1Pop
            absFrame={frame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            kickImpulse={kickImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}

        {actIdx > 0 && actSf < 7 && (
          <SceneWipeOverlay sf={actSf} color={actIdx % 2 === 1 ? POP_BLUE : POP_ORANGE} />
        )}

        <ZhSubtitleBar
          timeSec={timeSec}
          cues={wordsTimeline.cues}
          zhTranslations={zhTranslations}
          visible={showZhSubtitles}
        />

        <PopPaperGrainOverlay frame={frame} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      {audioFile && (
        <Audio
          src={staticFile(audioFile)}
          startFrom={sliceOffsetFrames}
        />
      )}

      <ShaderStage
        preset={shot.shader}
        timeSec={timeSec}
        energy={effectiveEnergy}
        beatImpulse={beatImpulse}
      />

      <ShotStage
        shot={shot}
        frame={frame}
        localFrame={localFrame}
        beatImpulse={beatImpulse}
        kickImpulse={kickImpulse}
        energy={effectiveEnergy}
        availableAssets={availableAssets}
        beatIndex={beatIndex}
        halfBeatIndex={halfBeatIndex}
      />

      <ParticleCanvas
        preset={shot.particles}
        frame={frame}
        localFrame={localFrame}
        energy={effectiveEnergy}
        beatImpulse={beatImpulse}
      />

      <ComicOverlays
        shot={shot}
        frame={frame}
        localFrame={localFrame}
        beatImpulse={beatImpulse}
      />

      <TegakiAtmosphere
        shot={shot}
        frame={frame}
        localFrame={localFrame}
        beatImpulse={beatImpulse}
        kickImpulse={kickImpulse}
      />

      <KineticLyrics timeSec={timeSec} cues={wordsTimeline.cues} beatImpulse={beatImpulse} />

      <ZhSubtitleBar
        timeSec={timeSec}
        cues={wordsTimeline.cues}
        zhTranslations={zhTranslations}
        visible={showZhSubtitles}
      />
    </AbsoluteFill>
  );
};
