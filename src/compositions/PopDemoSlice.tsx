import type React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { ZhSubtitleBar } from '../components/ZhSubtitleBar.tsx';
import { POP_CREAM, PopPaperGrainOverlay } from '../components/pop/PopGraphics.tsx';
import {
  MV_FPS,
  frameToSec,
  getBeatImpulse,
  getOnsetImpulse,
  secToFrame,
} from '../lib/timeline.ts';
import type { RenaiNouProps } from '../types/mv.ts';
import { Act5Chorus1Pop } from './acts/Act5Chorus1Pop.tsx';

export const POP_DEMO_START_SEC = 57.3;
export const POP_DEMO_START_FRAME = secToFrame(POP_DEMO_START_SEC); // 3438
export const POP_DEMO_DURATION = 1090; // 18.17s -> 01:15.47 (Chorus 1 Scenes 1..6 benchmark)

export const PopDemoSlice: React.FC<RenaiNouProps> = ({
  audioAnalysis,
  frameCurves,
  wordsTimeline,
  zhTranslations,
  showZhSubtitles = true,
  audioFile,
  sfxAudioFile = null,
  enableSfx = false,
  sfxVolume = 0.28,
  availableAssets,
  sliceOffsetFrames = POP_DEMO_START_FRAME,
}) => {
  const relFrame = useCurrentFrame();
  const absFrame = relFrame + sliceOffsetFrames;
  const timeSec = frameToSec(absFrame, MV_FPS);

  const beatImpulse = getBeatImpulse(timeSec, audioAnalysis.beats);
  const kickImpulse = getOnsetImpulse(timeSec, audioAnalysis.kickOnsets);
  const beatFlip = Math.floor((timeSec * audioAnalysis.bpm) / 60);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {audioFile && <Audio src={staticFile(audioFile)} startFrom={sliceOffsetFrames} />}
      {enableSfx && sfxAudioFile && (
        <Audio src={staticFile(sfxAudioFile)} startFrom={sliceOffsetFrames} volume={sfxVolume} />
      )}

      <Act5Chorus1Pop
        absFrame={absFrame}
        timeSec={timeSec}
        beatImpulse={beatImpulse}
        kickImpulse={kickImpulse}
        beatFlip={beatFlip}
        frameCurves={frameCurves}
        availableAssets={availableAssets}
        demoOnly
      />

      <ZhSubtitleBar
        timeSec={timeSec}
        cues={wordsTimeline.cues}
        zhTranslations={zhTranslations}
        visible={showZhSubtitles}
      />

      <PopPaperGrainOverlay frame={absFrame} />
    </AbsoluteFill>
  );
};
