import type React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { ZhSubtitleBar } from '../components/ZhSubtitleBar.tsx';
import {
  POP_BLUE,
  POP_CREAM,
  POP_ORANGE,
  PopPaperGrainOverlay,
  PopTransitionOverlay,
} from '../components/pop/PopGraphics.tsx';
import {
  MV_FPS,
  frameToSec,
  getBeatImpulse,
  getOnsetImpulse,
  secToFrame,
} from '../lib/timeline.ts';
import type { RenaiNouProps } from '../types/mv.ts';
import { Act1IntroAndTitlePop } from './acts/Act1IntroAndTitlePop.tsx';
import { Act3VerseA1Pop } from './acts/Act3VerseA1Pop.tsx';
import { Act4PreChorusB1Pop } from './acts/Act4PreChorusB1Pop.tsx';
import { Act5Chorus1Pop } from './acts/Act5Chorus1Pop.tsx';
import { Act6InterludeMimePop } from './acts/Act6InterludeMimePop.tsx';
import { Act7VerseA2FastPop } from './acts/Act7VerseA2FastPop.tsx';
import { Act8BridgeClimaxPop } from './acts/Act8BridgeClimaxPop.tsx';
import { Act9OutroEndcardPop } from './acts/Act9OutroEndcardPop.tsx';

export const RenaiNouFull: React.FC<RenaiNouProps> = ({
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
  sliceOffsetFrames = 0,
}) => {
  const relFrame = useCurrentFrame();
  const frame = relFrame + sliceOffsetFrames;
  const timeSec = frameToSec(frame, MV_FPS);

  const beatImpulse = getBeatImpulse(timeSec, audioAnalysis.beats);
  const kickImpulse = getOnsetImpulse(timeSec, audioAnalysis.kickOnsets);
  const beatFlip = Math.floor((timeSec * audioAnalysis.bpm) / 60);

  const actIdx =
    timeSec >= 172.81
      ? 7
      : timeSec >= 121.75
        ? 6
        : timeSec >= 94.63
          ? 5
          : timeSec >= 82.1
            ? 4
            : timeSec >= 57.3
              ? 3
              : timeSec >= 37.19
                ? 2
                : timeSec >= 18.85
                  ? 1
                  : 0;
  const actStartSec = [0, 18.85, 37.19, 57.3, 82.1, 94.63, 121.75, 172.81][actIdx];
  const actSf = Math.max(0, frame - secToFrame(actStartSec));

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {audioFile && <Audio src={staticFile(audioFile)} startFrom={sliceOffsetFrames} />}
      {enableSfx && sfxAudioFile && (
        <Audio src={staticFile(sfxAudioFile)} startFrom={sliceOffsetFrames} volume={sfxVolume} />
      )}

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
      {actIdx === 4 && (
        <Act6InterludeMimePop
          absFrame={frame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          kickImpulse={kickImpulse}
          beatFlip={beatFlip}
          frameCurves={frameCurves}
          availableAssets={availableAssets}
        />
      )}
      {actIdx === 5 && (
        <Act7VerseA2FastPop
          absFrame={frame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          kickImpulse={kickImpulse}
          beatFlip={beatFlip}
          frameCurves={frameCurves}
          availableAssets={availableAssets}
        />
      )}
      {actIdx === 6 && (
        <Act8BridgeClimaxPop
          absFrame={frame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          kickImpulse={kickImpulse}
          beatFlip={beatFlip}
          frameCurves={frameCurves}
          availableAssets={availableAssets}
        />
      )}
      {actIdx === 7 && (
        <Act9OutroEndcardPop
          absFrame={frame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          kickImpulse={kickImpulse}
          beatFlip={beatFlip}
          frameCurves={frameCurves}
          availableAssets={availableAssets}
        />
      )}

      {actIdx > 0 && (
        <PopTransitionOverlay
          sf={actSf}
          kind={actIdx === 3 ? 'iris-heart' : actIdx === 7 ? 'fade' : 'wipe'}
          color={actIdx === 7 ? POP_CREAM : actIdx % 2 === 1 ? POP_BLUE : POP_ORANGE}
        />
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
};
