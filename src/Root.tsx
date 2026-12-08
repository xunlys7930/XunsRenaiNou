import type React from 'react';
import { Composition, Still, staticFile } from 'remotion';
import {
  POP_DEMO_DURATION,
  POP_DEMO_START_FRAME,
  PopDemoSlice,
} from './compositions/PopDemoSlice.tsx';
import { RenaiNouCover, RenaiNouCoverStoryboard } from './compositions/RenaiNouCover.tsx';
import { RenaiNouCoverB } from './compositions/RenaiNouCoverB.tsx';
import { RenaiNouCoverC } from './compositions/RenaiNouCoverC.tsx';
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
  RenaiNouEditorPropsSchema,
  WordsTimelineSchema,
  ZhTranslationsSchema,
  type AudioAnalysis,
  type FrameCurves,
  type RenaiNouEditorProps,
  type RenaiNouProps,
  type WordsTimeline,
} from './types/mv.ts';

const LOCAL_AUDIO_PATH = 'audio/恋愛脳 - 七音阿卡莉（原唱完整版）.m4a';
const LOCAL_SFX_PATH = 'audio/renainou-sfx-subtle.wav';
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
  const [rawAudio, rawFrames, rawWords, rawZh, rawExample, hasAudio, hasSfx] = await Promise.all([
    fetchJsonSafe(LOCAL_AUDIO_JSON),
    fetchJsonSafe(LOCAL_FRAMES_JSON),
    fetchJsonSafe(LOCAL_WORDS_JSON),
    fetchJsonSafe(LOCAL_ZH_JSON),
    fetchJsonSafe(EXAMPLE_JSON),
    assetExists(LOCAL_AUDIO_PATH),
    assetExists(LOCAL_SFX_PATH),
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
    'assets/pop/pop-b1-mime-notes.png',
    'assets/pop/pop-b1-mime-notes-b.png',
    'assets/pop/pop-b2-100pt-smug.png',
    'assets/pop/pop-b2-100pt-smug-b.png',
    'assets/pop/pop-b3-mine-pout.png',
    'assets/pop/pop-b3-mine-pout-b.png',
    'assets/pop/pop-b4-lie-loop-duo.png',
    'assets/pop/pop-b4-lie-loop-duo-b.png',
    'assets/pop/pop-s1-overload-hearts.png',
    'assets/pop/pop-s1-overload-hearts-b.png',
    'assets/pop/pop-s2-unstable-float.png',
    'assets/pop/pop-s2-unstable-float-b.png',
    'assets/pop/pop-s3-chorus-finale-duo.png',
    'assets/pop/pop-s3-chorus-finale-duo-b.png',
    'assets/pop/pop-c1-boundary-reach.png',
    'assets/pop/pop-c1-boundary-reach-b.png',
    'assets/pop/pop-c2-ego-cheer-tea.png',
    'assets/pop/pop-c2-ego-cheer-tea-b.png',
    'assets/pop/pop-c3-empty-bowl-quiet.png',
    'assets/pop/pop-c3-empty-bowl-quiet-b.png',
    'assets/pop/pop-c5-confession-embrace.png',
    'assets/pop/pop-c5-confession-embrace-b.png',
    'assets/pop/pop-c6-finale-call-response.png',
    'assets/pop/pop-c6-finale-call-response-b.png',
    'assets/pop/pop-c7-outro-wave-chibi.png',
    'assets/pop/pop-c7-outro-wave-chibi-b.png',
    'assets/pop/pop-c4-close-tease-duo.png',
    'assets/pop/pop-c4-close-tease-duo-b.png',
    'assets/pop/pop-emblems-duo.png',
    'assets/pop/pop-emblems-duo-b.png',
    'assets/pop/pop-cover-hero-v1.png',
    'assets/pop/pop-cover-storyboard-v2.png',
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
    sfxAudioFile: hasSfx ? LOCAL_SFX_PATH : null,
    enableSfx: false,
    sfxVolume: 0.28,
    availableAssets,
    sliceOffsetFrames: 0,
  };
}

let cachedProjectDataPromise: Promise<RenaiNouProps> | null = null;

function getProjectDataCached(): Promise<RenaiNouProps> {
  if (!cachedProjectDataPromise) {
    cachedProjectDataPromise = loadProjectData().catch((err) => {
      cachedProjectDataPromise = null;
      throw err;
    });
  }
  return cachedProjectDataPromise;
}

const DEFAULT_EDITOR_PROPS: RenaiNouEditorProps = {
  enableSfx: false,
  sfxVolume: 0.28,
  showZhSubtitles: true,
};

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
  sfxAudioFile: null,
  enableSfx: false,
  sfxVolume: 0.28,
  availableAssets: {},
  sliceOffsetFrames: 0,
};

function mergeInputProps(
  loaded: RenaiNouProps,
  inputProps: Record<string, unknown>
): RenaiNouProps {
  return {
    ...loaded,
    showZhSubtitles:
      typeof inputProps.showZhSubtitles === 'boolean'
        ? inputProps.showZhSubtitles
        : loaded.showZhSubtitles,
    enableSfx:
      typeof inputProps.enableSfx === 'boolean' ? inputProps.enableSfx : loaded.enableSfx,
    sfxVolume:
      typeof inputProps.sfxVolume === 'number' && Number.isFinite(inputProps.sfxVolume)
        ? Math.min(1, Math.max(0, inputProps.sfxVolume))
        : (loaded.sfxVolume ?? 0.28),
  };
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RenaiNouFull"
        component={RenaiNouFull as unknown as React.ComponentType<RenaiNouEditorProps>}
        durationInFrames={MV_DURATION_FRAMES}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        schema={RenaiNouEditorPropsSchema}
        defaultProps={DEFAULT_EDITOR_PROPS}
        calculateMetadata={async ({ props }) => {
          const loaded = await getProjectDataCached();
          return {
            props: mergeInputProps(loaded, props) as unknown as RenaiNouEditorProps,
          };
        }}
      />

      <Composition
        id="ClimaxSlice"
        component={RenaiNouFull as unknown as React.ComponentType<RenaiNouEditorProps>}
        durationInFrames={CLIMAX_SLICE_DURATION}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        schema={RenaiNouEditorPropsSchema}
        defaultProps={DEFAULT_EDITOR_PROPS}
        calculateMetadata={async ({ props }) => {
          const loaded = await getProjectDataCached();
          return {
            props: {
              ...mergeInputProps(loaded, props),
              sliceOffsetFrames: CLIMAX_SLICE_START_FRAME,
            } as unknown as RenaiNouEditorProps,
          };
        }}
      />

      <Still
        id="RenaiNouCover"
        component={RenaiNouCover as unknown as React.ComponentType<Record<string, unknown>>}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={async () => {
          const loaded = await getProjectDataCached();
          return {
            props: loaded as unknown as Record<string, unknown>,
          };
        }}
      />

      <Still
        id="RenaiNouCoverStoryboard"
        component={RenaiNouCoverStoryboard as unknown as React.ComponentType<Record<string, unknown>>}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={async () => {
          const loaded = await getProjectDataCached();
          return {
            props: loaded as unknown as Record<string, unknown>,
          };
        }}
      />

      <Still
        id="RenaiNouCoverB"
        component={RenaiNouCoverB as unknown as React.ComponentType<Record<string, unknown>>}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={async () => {
          const loaded = await getProjectDataCached();
          return {
            props: loaded as unknown as Record<string, unknown>,
          };
        }}
      />

      <Still
        id="RenaiNouCoverC"
        component={RenaiNouCoverC as unknown as React.ComponentType<Record<string, unknown>>}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        defaultProps={DEFAULT_EMPTY_PROPS as unknown as Record<string, unknown>}
        calculateMetadata={async () => {
          const loaded = await getProjectDataCached();
          return {
            props: loaded as unknown as Record<string, unknown>,
          };
        }}
      />

      <Composition
        id="PopDemoSlice"
        component={PopDemoSlice as unknown as React.ComponentType<RenaiNouEditorProps>}
        durationInFrames={POP_DEMO_DURATION}
        fps={MV_FPS}
        width={MV_WIDTH}
        height={MV_HEIGHT}
        schema={RenaiNouEditorPropsSchema}
        defaultProps={DEFAULT_EDITOR_PROPS}
        calculateMetadata={async ({ props }) => {
          const loaded = await getProjectDataCached();
          return {
            props: {
              ...mergeInputProps(loaded, props),
              sliceOffsetFrames: POP_DEMO_START_FRAME,
            } as unknown as RenaiNouEditorProps,
          };
        }}
      />
    </>
  );
};
