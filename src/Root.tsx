import type React from 'react';
import { Composition, staticFile } from 'remotion';
import {
  POP_DEMO_DURATION,
  POP_DEMO_START_FRAME,
  PopDemoSlice,
} from './compositions/PopDemoSlice.tsx';
import { RenaiNouFull } from './compositions/RenaiNouFull.tsx';
import {
  CLIMAX_SLICE_DURATION,
  CLIMAX_SLICE_START_FRAME,
  SHOT_MANIFEST,
} from './lib/storyboard.ts';
import { MV_DURATION_FRAMES, MV_FPS, MV_HEIGHT, MV_WIDTH } from './lib/timeline.ts';
import {
  AudioAnalysisSchema,
  FrameCurvesSchema,
  WordsTimelineSchema,
  ZhTranslationsSchema,
  type AudioAnalysis,
  type FrameCurves,
  type RenaiNouProps,
  type WordsTimeline,
} from './types/mv.ts';

const LOCAL_AUDIO_PATH = 'audio/恋愛脳 - 七音阿卡莉（原唱完整版）.m4a';
const LOCAL_AUDIO_JSON = 'data/local/renainou.audio.json';
const LOCAL_FRAMES_JSON = 'data/local/renainou.frames.60fps.json';
const LOCAL_WORDS_JSON = 'data/local/renainou.ja.words.json';
const LOCAL_ZH_JSON = 'data/local/renainou.zh.json';
const EXAMPLE_JSON = 'data/timeline.example.json';

async function assetExists(relPath: string): Promise<boolean> {
  try {
    const res = await fetch(staticFile(relPath), { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

async function fetchJsonSafe(relPath: string): Promise<unknown | null> {
  try {
    const res = await fetch(staticFile(relPath));
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function loadProjectData(): Promise<RenaiNouProps> {
  const [rawAudio, rawFrames, rawWords, rawZh, rawExample, hasAudio] = await Promise.all([
    fetchJsonSafe(LOCAL_AUDIO_JSON),
    fetchJsonSafe(LOCAL_FRAMES_JSON),
    fetchJsonSafe(LOCAL_WORDS_JSON),
    fetchJsonSafe(LOCAL_ZH_JSON),
    fetchJsonSafe(EXAMPLE_JSON),
    assetExists(LOCAL_AUDIO_PATH),
  ]);

  const fallbackObj = (rawExample && typeof rawExample === 'object' ? rawExample : {}) as {
    audio?: unknown;
    words?: unknown;
  };

  const parsedAudio = AudioAnalysisSchema.safeParse(rawAudio ?? fallbackObj.audio);
  const audioAnalysis: AudioAnalysis = parsedAudio.success
    ? parsedAudio.data
    : {
        file: 'fallback',
        durationSec: 186.5,
        sampleRate: 44100,
        fps: MV_FPS,
        bpm: 156.61,
        downbeatPhase: 0,
        beats: [],
        downbeatsSec: [],
        onsets: [],
        strongOnsetsSec: [],
        kickOnsets: [],
        snareOnsets: [],
        sections: [],
      };

  const parsedFrames = FrameCurvesSchema.safeParse(rawFrames);
  const frameCurves: FrameCurves | null = parsedFrames.success ? parsedFrames.data : null;

  const parsedWords = WordsTimelineSchema.safeParse(rawWords ?? fallbackObj.words);
  const wordsTimeline: WordsTimeline = parsedWords.success
    ? parsedWords.data
    : { title: '恋愛脳', language: 'ja', cues: [] };

  const parsedZh = ZhTranslationsSchema.safeParse(rawZh);
  const zhTranslations: Record<string, string> = parsedZh.success
    ? parsedZh.data.translations
    : {};

  const uniquePaths = new Set<string>([
    'assets/demo/demo-01-sway.png',
    'assets/demo/demo-01-sway-b.png',
    'assets/demo/demo-02-deepseek-pop.png',
    'assets/demo/demo-03-claude-pop.png',
    'assets/demo/demo-04-chibi-chaos.png',
    'assets/demo/demo-04-chibi-chaos-b.png',
    'assets/pop/pop-a1-bowl-panic.png',
    'assets/pop/pop-a1-bowl-panic-b.png',
    'assets/pop/pop-a2-eye-contact-freeze.png',
    'assets/pop/pop-a2-eye-contact-freeze-b.png',
    'assets/pop/pop-a3-unsaid-split.png',
    'assets/pop/pop-a3-unsaid-split-b.png',
    'assets/pop/pop-a4-chibi-123.png',
    'assets/pop/pop-a4-chibi-123-b.png',
  ]);
  for (const shot of SHOT_MANIFEST) {
    uniquePaths.add(shot.assetPath);
    if (shot.framePaths) {
      for (const fp of shot.framePaths) {
        uniquePaths.add(fp);
      }
    }
    if (shot.videoPath) uniquePaths.add(shot.videoPath);
  }

  const probeEntries = await Promise.all(
    Array.from(uniquePaths).map(async (p) => [p, await assetExists(p)] as const)
  );
  const availableAssets: Record<string, boolean> = Object.fromEntries(probeEntries);

  return {
    audioAnalysis,
    frameCurves,
    wordsTimeline,
    zhTranslations,
    showZhSubtitles: true,
    audioFile: hasAudio ? LOCAL_AUDIO_PATH : null,
    availableAssets,
    sliceOffsetFrames: 0,
  };
}

const DEFAULT_EMPTY_PROPS: RenaiNouProps = {
  audioAnalysis: {
    file: 'unloaded',
    durationSec: 186.5,
    sampleRate: 44100,
    fps: MV_FPS,
    bpm: 156.61,
    downbeatPhase: 0,
    beats: [],
    downbeatsSec: [],
    onsets: [],
    strongOnsetsSec: [],
    kickOnsets: [],
    snareOnsets: [],
    sections: [],
  },
  frameCurves: null,
  wordsTimeline: { title: '恋愛脳', language: 'ja', cues: [] },
  zhTranslations: {},
  showZhSubtitles: true,
  audioFile: null,
  availableAssets: {},
  sliceOffsetFrames: 0,
};

function mergeShowZhSubtitles(
  loaded: RenaiNouProps,
  inputProps: Record<string, unknown>
): RenaiNouProps {
  return typeof inputProps.showZhSubtitles === 'boolean'
    ? { ...loaded, showZhSubtitles: inputProps.showZhSubtitles }
    : loaded;
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RenaiNouFull"
        component={RenaiNouFull as unknown as React.ComponentType<Record<string, unknown>>}
        durationInFrames={MV_DURATION_FRAMES}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={async ({ props }) => {
          const loaded = await loadProjectData();
          return {
            props: mergeShowZhSubtitles(loaded, props) as unknown as Record<string, unknown>,
          };
        }}
      />

      <Composition
        id="ClimaxSlice"
        component={RenaiNouFull as unknown as React.ComponentType<Record<string, unknown>>}
        durationInFrames={CLIMAX_SLICE_DURATION}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={{
          ...(DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>),
          sliceOffsetFrames: CLIMAX_SLICE_START_FRAME,
        }}
        calculateMetadata={async ({ props }) => {
          const loaded = await loadProjectData();
          return {
            props: {
              ...mergeShowZhSubtitles(loaded, props),
              sliceOffsetFrames: CLIMAX_SLICE_START_FRAME,
            } as unknown as Record<string, unknown>,
          };
        }}
      />

      <Composition
        id="PopDemoSlice"
        component={PopDemoSlice as unknown as React.ComponentType<Record<string, unknown>>}
        durationInFrames={POP_DEMO_DURATION}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={{
          ...(DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>),
          sliceOffsetFrames: POP_DEMO_START_FRAME,
        }}
        calculateMetadata={async ({ props }) => {
          const loaded = await loadProjectData();
          return {
            props: {
              ...mergeShowZhSubtitles(loaded, props),
              sliceOffsetFrames: POP_DEMO_START_FRAME,
            } as unknown as Record<string, unknown>,
          };
        }}
      />
    </>
  );
};
