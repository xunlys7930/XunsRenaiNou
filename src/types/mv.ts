import { z } from 'zod';

export type ShaderPreset =
  | 'paper-warm'
  | 'halftone-pop'
  | 'dusk-bloom'
  | 'speedlines-impact'
  | 'none';

export type ParticlePreset =
  | 'none'
  | 'floating-dust'
  | 'sparkle-burst'
  | 'boundary-shatter'
  | 'pages-and-bubbles';

export type ShotMediaType = 'image' | 'sequence' | 'video';

export type TegakiType = 'cutout-diff' | 'sketch-lineart' | 'manga-panel' | 'hero-cg';

export type FrameStepMode = 'beat' | 'half-beat' | 'step-12fps' | 'snap-mid';

export type BlendMode = 'normal' | 'multiply';

export type TransitionPreset = 'none' | 'wipe-blue' | 'wipe-orange' | 'flash-paper' | 'shutter-pop';

export type FrameStyle = 'full' | 'manga-border' | 'letterbox';

export type ActId =
  | 'intro'
  | 'title-card'
  | 'verse-a1'
  | 'pre-chorus-b1'
  | 'chorus-1'
  | 'interlude-mime'
  | 'verse-a2-fast'
  | 'bridge-climax'
  | 'outro-endcard';

export type CameraMotion =
  | 'static-breathe'
  | 'push-in'
  | 'pull-out'
  | 'pan-left'
  | 'pan-right'
  | 'sway-4frame'
  | 'split-screen'
  | 'beat-snap'
  | 'impact-shake';

export type OverlayEffect =
  | 'none'
  | 'intro-silhouettes'
  | 'title-card'
  | 'comic-3panel'
  | 'bubble-light'
  | 'onomatopoeia-stare'
  | 'red-alert-stop'
  | 'count-123'
  | 'token-rice'
  | 'split-screen-unsaid'
  | 'flash-white-heartbeat'
  | 'red-alert-distance'
  | 'no-sticker'
  | 'memo-egg'
  | 'mime-bubble-stay'
  | 'stamp-100'
  | 'bubble-mine'
  | 'split-screen-lie-loop'
  | 'climax-pounce-flash'
  | 'outro-endcard';

export const BeatPointSchema = z.object({
  index: z.number(),
  timeSec: z.number(),
  bar: z.number(),
  beatInBar: z.number(),
  isDownbeat: z.boolean(),
  strength: z.number(),
});

export const OnsetPointSchema = z.object({
  timeSec: z.number(),
  strength: z.number(),
});

export const SectionItemSchema = z.object({
  index: z.number(),
  startSec: z.number(),
  endSec: z.number(),
  avgEnergy: z.number(),
  peakEnergy: z.number(),
  kind: z.string(),
});

export const AudioAnalysisSchema = z.object({
  file: z.string(),
  durationSec: z.number(),
  sampleRate: z.number(),
  fps: z.number(),
  detectedBpm: z.number().optional(),
  bpm: z.number(),
  downbeatPhase: z.number().default(0),
  beats: z.array(BeatPointSchema),
  downbeatsSec: z.array(z.number()),
  onsets: z.array(OnsetPointSchema),
  strongOnsetsSec: z.array(z.number()),
  kickOnsets: z.array(OnsetPointSchema),
  snareOnsets: z.array(OnsetPointSchema),
  sections: z.array(SectionItemSchema),
});

export const FrameCurvesSchema = z.object({
  fps: z.number(),
  durationSec: z.number(),
  frameCount: z.number(),
  rms: z.array(z.number()),
  percussive: z.array(z.number()),
  harmonic: z.array(z.number()),
  onset: z.array(z.number()),
  centroid: z.array(z.number()),
  bands: z.object({
    subBass: z.array(z.number()),
    bass: z.array(z.number()),
    lowMid: z.array(z.number()),
    vocal: z.array(z.number()),
    high: z.array(z.number()),
  }),
});

export const WordTimingSchema = z.object({
  text: z.string(),
  startSec: z.number(),
  endSec: z.number(),
  source: z.string().optional(),
  confidence: z.number().optional(),
});

export const CharTimingSchema = z.object({
  char: z.string(),
  startSec: z.number(),
  endSec: z.number(),
});

export const LyricCueSchema = z.object({
  id: z.string(),
  role: z.enum(['lead', 'call', 'response']).default('lead'),
  jp: z.string(),
  startSec: z.number(),
  endSec: z.number(),
  vocalStartSec: z.number(),
  vocalEndSec: z.number(),
  avgConfidence: z.number().optional(),
  words: z.array(WordTimingSchema),
  chars: z.array(CharTimingSchema).optional(),
});

export const WordsTimelineSchema = z.object({
  title: z.string(),
  language: z.string(),
  method: z.string().optional(),
  cues: z.array(LyricCueSchema),
});

export const ZhTranslationsSchema = z.object({
  title: z.string(),
  language: z.string().default('zh-CN'),
  notes: z.string().optional(),
  translations: z.record(z.string(), z.string()),
});

export type BeatPoint = z.infer<typeof BeatPointSchema>;
export type OnsetPoint = z.infer<typeof OnsetPointSchema>;
export type AudioAnalysis = z.infer<typeof AudioAnalysisSchema>;
export type FrameCurves = z.infer<typeof FrameCurvesSchema>;
export type WordTiming = z.infer<typeof WordTimingSchema>;
export type LyricCue = z.infer<typeof LyricCueSchema>;
export type WordsTimeline = z.infer<typeof WordsTimelineSchema>;

export interface ShotSpec {
  id: string;
  act: ActId;
  cueId?: string;
  startFrame: number;
  endFrame: number;
  title: string;
  actionNote: string;
  camera: CameraMotion;
  mediaType: ShotMediaType;
  assetPath: string;
  framePaths?: string[];
  frameStepMode?: FrameStepMode;
  tegakiType?: TegakiType;
  blendMode?: BlendMode;
  transparentLayer?: boolean;
  transitionIn?: TransitionPreset;
  frameStyle?: FrameStyle;
  videoPath?: string;
  isOmniSlot?: boolean;
  shader: ShaderPreset;
  particles: ParticlePreset;
  overlay: OverlayEffect;
  energyBias?: number;
}

export const RenaiNouEditorPropsSchema = z.object({
  enableSfx: z.boolean(),
  sfxVolume: z.number().min(0).max(1).step(0.02),
  showZhSubtitles: z.boolean(),
});

export type RenaiNouEditorProps = z.infer<typeof RenaiNouEditorPropsSchema>;

export interface RenaiNouProps {
  audioAnalysis: AudioAnalysis;
  frameCurves: FrameCurves | null;
  wordsTimeline: WordsTimeline;
  zhTranslations: Record<string, string>;
  showZhSubtitles?: boolean;
  audioFile: string | null;
  sfxAudioFile?: string | null;
  enableSfx?: boolean;
  sfxVolume?: number;
  availableAssets: Record<string, boolean>;
  sliceOffsetFrames?: number;
}
