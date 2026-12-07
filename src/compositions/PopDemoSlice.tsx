import type React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ZhSubtitleBar } from '../components/ZhSubtitleBar.tsx';
import {
  AudioSpectrumBars,
  ChromaticText,
  HazardTickerBar,
  LiveSvgCross,
  LiveSvgHeart,
  POP_BLUE,
  POP_CREAM,
  POP_CYAN,
  POP_DISPLAY,
  POP_GOLD,
  POP_GRAIN_URI,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SANS,
  POP_SERIF,
  PerspectivePopGrid,
  PopCharacterCard,
  PopSunburstWheel,
  RadialSpectrumRing,
  popSpring,
} from '../components/pop/PopGraphics.tsx';
import {
  MV_FPS,
  MV_HEIGHT,
  MV_WIDTH,
  clamp01,
  frameToSec,
  getBeatImpulse,
  getOnsetImpulse,
  mulberry32,
  secToFrame,
} from '../lib/timeline.ts';
import type { RenaiNouProps } from '../types/mv.ts';

export const POP_DEMO_START_SEC = 57.3;
export const POP_DEMO_START_FRAME = secToFrame(POP_DEMO_START_SEC); // 3438
export const POP_DEMO_DURATION = 1090; // 18.17s -> 01:15.47 (full Chorus 1 first half)

const SCENE_STARTS_SEC = [57.3, 60.28, 63.5, 65.78, 69.58, 72.5] as const;

function pickTwoFrameAsset(
  primary: string,
  secondary: string,
  availableAssets: Record<string, boolean>,
  beatFlip: number
): string | undefined {
  const hasA = Boolean(availableAssets[primary]);
  const hasB = Boolean(availableAssets[secondary]);
  if (hasA && hasB) return beatFlip % 2 === 0 ? primary : secondary;
  if (hasA) return primary;
  if (hasB) return secondary;
  return undefined;
}

const PopWordSticker: React.FC<{
  text: string;
  enterFrame: number;
  bg?: string;
  fg?: string;
  fontSize?: number;
  rotateDeg?: number;
  fromX?: number;
  fromY?: number;
  vertical?: boolean;
  fontFamily?: string;
}> = ({
  text,
  enterFrame,
  bg = '#FFFFFF',
  fg = POP_INK,
  fontSize = 84,
  rotateDeg = 0,
  fromX = 0,
  fromY = 60,
  vertical = false,
  fontFamily = POP_SANS,
}) => {
  if (enterFrame < 0) return null;
  const s = popSpring(enterFrame, 0, { damping: 11, stiffness: 280, mass: 0.55 });
  const tx = interpolate(s, [0, 1], [fromX, 0]);
  const ty = interpolate(s, [0, 1], [fromY, 0]);
  const sc = interpolate(s, [0, 1], [0.68, 1]);

  return (
    <div
      style={{
        display: 'inline-block',
        backgroundColor: bg,
        color: fg,
        border: `6px solid ${POP_INK}`,
        borderRadius: 20,
        padding: vertical ? '22px 16px' : '12px 28px',
        boxShadow: `10px 10px 0 ${POP_INK}`,
        fontSize,
        fontWeight: 900,
        fontFamily,
        letterSpacing: 3,
        lineHeight: 1.08,
        whiteSpace: 'nowrap',
        writingMode: vertical ? 'vertical-rl' : undefined,
        textOrientation: vertical ? 'upright' : undefined,
        transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rotateDeg}deg) scale(${sc.toFixed(3)})`,
      }}
    >
      {text}
    </div>
  );
};

export const PopDemoSlice: React.FC<RenaiNouProps> = ({
  audioAnalysis,
  frameCurves,
  wordsTimeline,
  zhTranslations,
  showZhSubtitles = true,
  audioFile,
  availableAssets,
  sliceOffsetFrames = POP_DEMO_START_FRAME,
}) => {
  const relFrame = useCurrentFrame();
  const absFrame = relFrame + sliceOffsetFrames;
  const timeSec = frameToSec(absFrame, MV_FPS);

  const beatImpulse = getBeatImpulse(timeSec, audioAnalysis.beats);
  const kickImpulse = getOnsetImpulse(timeSec, audioAnalysis.kickOnsets);
  const beatFlip = Math.floor((timeSec * audioAnalysis.bpm) / 60);

  // Active scene index (0..5)
  let sceneIdx = 0;
  for (let i = SCENE_STARTS_SEC.length - 1; i >= 0; i--) {
    if (timeSec >= SCENE_STARTS_SEC[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sceneStartFrame = secToFrame(SCENE_STARTS_SEC[sceneIdx]);
  const sf = Math.max(0, absFrame - sceneStartFrame);

  // Global micro kick recoil on strong beats
  const kickScale = 1 + 0.014 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {audioFile && <Audio src={staticFile(audioFile)} startFrom={sliceOffsetFrames} />}

      <AbsoluteFill style={{ transform: `scale(${kickScale.toFixed(4)})` }}>
        {sceneIdx === 0 && (
          <Scene1Mawaru
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 1 && (
          <Scene2Karamatte
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 2 && (
          <Scene3Tarinai
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            kickImpulse={kickImpulse}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 3 && (
          <Scene4AiNouYou
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 4 && (
          <Scene5RenaiNo
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 5 && (
          <Scene6RenaiNouFinale
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
      </AbsoluteFill>

      {/* Snappy 6-frame geometric wipe at scene boundaries (skip scene 0 frame 0) */}
      {sceneIdx > 0 && sf < 7 && (
        <SceneWipeOverlay sf={sf} color={sceneIdx % 2 === 1 ? POP_BLUE : POP_ORANGE} />
      )}

      {/* Fixed bottom minimalist Chinese subtitle bar */}
      <ZhSubtitleBar
        timeSec={timeSec}
        cues={wordsTimeline.cues}
        zhTranslations={zhTranslations}
        visible={showZhSubtitles}
      />

      {/* Subtle static 12fps paper dot texture overlay (zero SVG filters) */}
      <AbsoluteFill
        style={{
          backgroundImage: POP_GRAIN_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '96px 96px',
          backgroundPosition: `${(Math.floor(absFrame / 5) * 13) % 96}px ${(Math.floor(absFrame / 5) * 9) % 96}px`,
          mixBlendMode: 'multiply',
          opacity: 0.24,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

const SceneWipeOverlay: React.FC<{ sf: number; color: string }> = ({ sf, color }) => {
  const p = clamp01(sf / 7);
  const eased = 1 - Math.pow(1 - p, 3);
  const shift = eased * 135;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          bottom: '-10%',
          left: '-15%',
          width: '130%',
          transform: `translateX(${shift.toFixed(1)}%) skewX(-14deg)`,
          display: 'flex',
        }}
      >
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ width: 28, backgroundColor: '#FFFFFF' }} />
        <div style={{ width: 16, backgroundColor: POP_INK }} />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 1: 57.30s - 60.28s | まわるまわる　ふたりのフィーリン
 * ============================================================================ */
const Scene1Mawaru: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: RenaiNouProps['frameCurves'];
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const enter = popSpring(sf, 0, { damping: 12, stiffness: 220 });
  const swayAsset = pickTwoFrameAsset(
    'assets/demo/demo-01-sway.png',
    'assets/demo/demo-01-sway-b.png',
    availableAssets,
    beatFlip
  );
  const bgScroll = (sf * 6) % 800;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.28} />

      {/* Giant kinetic background typography watermark */}
      <div
        style={{
          position: 'absolute',
          left: -200,
          top: 90,
          whiteSpace: 'nowrap',
          fontSize: 220,
          fontWeight: 900,
          fontFamily: POP_DISPLAY,
          color: 'rgba(31, 111, 235, 0.08)',
          transform: `rotate(-7deg) translateX(-${bgScroll}px)`,
          pointerEvents: 'none',
        }}
      >
        MAWARU // MAWARU // FEAT. DEEPSEEK &amp; CLAUDE //
      </div>

      {/* Live audio radial equalizer + spinning sunburst centerpiece */}
      <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={330} />

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -26,
          transform: `translateX(-50%) scale(${interpolate(enter, [0, 1], [0.55, 1]).toFixed(3)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath={swayAsset}
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={980}
          height={820}
          rotateDeg={beatFlip % 2 === 0 ? -2.5 : 2.5}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Poster Kinetic Typography synced strictly to renainou.ja.words.json */}
      <div style={{ position: 'absolute', left: 90, top: 82 }}>
        <PopWordSticker
          text="まわる"
          enterFrame={absFrame - secToFrame(57.33)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={92}
          rotateDeg={-4}
          fromX={-160}
          fromY={0}
        />
      </div>

      <div style={{ position: 'absolute', right: 96, top: 156 }}>
        <PopWordSticker
          text="まわる"
          enterFrame={absFrame - secToFrame(57.96)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={92}
          rotateDeg={4}
          fromX={160}
          fromY={0}
        />
      </div>

      <div style={{ position: 'absolute', left: 108, top: 300 }}>
        <PopWordSticker
          text="ふたりの"
          enterFrame={absFrame - secToFrame(58.56)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={68}
          vertical
          rotateDeg={-2}
          fromX={0}
          fromY={120}
        />
      </div>

      {timeSec >= 59.32 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 84,
            transform: 'translateX(-50%)',
            zIndex: 10,
          }}
        >
          <PopWordSticker
            text="フィーリン"
            enterFrame={absFrame - secToFrame(59.32)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={106}
            rotateDeg={-1.5}
            fromY={110}
            fontFamily={POP_SERIF}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 2: 60.28s - 63.50s | からまって沼ってるハート　君のせいだよ？
 * ============================================================================ */
const Scene2Karamatte: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const splitS = popSpring(sf, 0, { damping: 14, stiffness: 220 });
  const offset = interpolate(splitS, [0, 1], [600, 0]);
  const parallax = Math.sin(sf * 0.08) * 18;
  const heartProg = timeSec >= 61.99 ? clamp01((timeSec - 61.99) / 0.45) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      {/* Left Diagonal Cobalt Panel */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 56% 0, 44% 100%, 0 100%)',
          transform: `translateX(${-offset}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.16,
            backgroundImage:
              'repeating-linear-gradient(45deg, #4CC9F0 0px, #4CC9F0 14px, transparent 14px, transparent 36px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 60 + parallax * 0.7,
            bottom: -26,
          }}
        >
          <PopCharacterCard
            assetPath="assets/demo/demo-02-deepseek-pop.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={740}
            height={820}
            rotateDeg={-3}
            shadowColor={POP_INK}
            anchorBottom
          />
        </div>
      </AbsoluteFill>

      {/* Right Diagonal Orange Panel */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_ORANGE,
          clipPath: 'polygon(56% 0, 100% 0, 100% 100%, 44% 100%)',
          transform: `translateX(${offset}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.18,
            backgroundImage: `radial-gradient(${POP_GOLD} 6px, transparent 6px)`,
            backgroundSize: '36px 36px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 60 - parallax * 0.7,
            bottom: -26,
          }}
        >
          <PopCharacterCard
            assetPath="assets/demo/demo-03-claude-pop.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={740}
            height={820}
            rotateDeg={3}
            shadowColor={POP_INK}
            anchorBottom
          />
        </div>
      </AbsoluteFill>

      {/* Crisp tilted center ink seam */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: -80,
          width: 18,
          height: MV_HEIGHT + 160,
          backgroundColor: POP_INK,
          transform: 'translateX(-50%) rotate(6.8deg)',
        }}
      />

      {/* Live stroke-dashoffset hand-drawn Heart @ 61.99s */}
      {timeSec >= 61.99 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            transform: `translate(-50%, -50%) scale(${(1 + 0.09 * beatImpulse).toFixed(3)})`,
          }}
        >
          <LiveSvgHeart progress={heartProg} size={360} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 66,
              fontWeight: 900,
              fontFamily: POP_SANS,
              color: '#FFFFFF',
              WebkitTextStroke: `8px ${POP_INK}`,
              paintOrder: 'stroke fill',
              transform: 'rotate(-6deg)',
            }}
          >
            ハート
          </div>
        </div>
      )}

      {/* Scene 2 Word Typography */}
      <div style={{ position: 'absolute', left: 56, top: 68 }}>
        <PopWordSticker
          text="からまって"
          enterFrame={absFrame - secToFrame(60.33)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={64}
          vertical
          rotateDeg={-2}
          fromY={-120}
        />
      </div>

      <div style={{ position: 'absolute', left: '50%', top: 62, transform: 'translateX(-50%)' }}>
        <PopWordSticker
          text="沼ってる"
          enterFrame={absFrame - secToFrame(61.3)}
          bg={POP_INK}
          fg={POP_GOLD}
          fontSize={82}
          rotateDeg={-4}
          fromY={-100}
        />
      </div>

      <div style={{ position: 'absolute', left: 260, bottom: 88 }}>
        <PopWordSticker
          text="君のせい"
          enterFrame={absFrame - secToFrame(62.38)}
          bg={POP_CYAN}
          fg={POP_INK}
          fontSize={74}
          rotateDeg={-3}
          fromX={-140}
          fromY={40}
        />
      </div>

      <div style={{ position: 'absolute', right: 170, bottom: 88 }}>
        <PopWordSticker
          text="だよ？"
          enterFrame={absFrame - secToFrame(63.16)}
          bg={POP_GOLD}
          fg={POP_INK}
          fontSize={96}
          rotateDeg={5}
          fromX={140}
          fromY={60}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 3: 63.50s - 65.78s | 「チョウド」や「テキド」じゃまだ足りない！
 * ============================================================================ */
const Scene3Tarinai: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  frameCurves: RenaiNouProps['frameCurves'];
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, kickImpulse, frameCurves, availableAssets }) => {
  const isInvert = timeSec >= 65.27 && timeSec < 65.36;
  const isOverload = timeSec >= 65.27;
  const bg = isInvert ? POP_CREAM : POP_INK;
  const raysSpin = (sf * 0.8) % 360;

  const deepseekIn =
    timeSec >= 63.52
      ? popSpring(absFrame - secToFrame(63.52), 0, { damping: 12, stiffness: 260, mass: 0.6 })
      : 0;
  const claudeIn =
    timeSec >= 64.22
      ? popSpring(absFrame - secToFrame(64.22), 0, { damping: 12, stiffness: 260, mass: 0.6 })
      : 0;

  const gaugeProgress = clamp01((timeSec - 63.5) / (65.27 - 63.5));
  const gaugeFillPct = isOverload
    ? 100
    : Math.round(35 + gaugeProgress * 65);
  const segCount = 12;
  const activeSegs = isOverload
    ? segCount
    : Math.max(1, Math.round((gaugeFillPct / 100) * segCount));

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {/* Subtle halftone dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 4px, transparent 4px)',
          backgroundSize: '36px 36px',
          pointerEvents: 'none',
        }}
      />

      {/* Full-center comic sunburst wedges (no empty black center ring) */}
      <svg
        width={MV_WIDTH}
        height={MV_HEIGHT}
        viewBox="-960 -540 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.14,
          transform: `rotate(${raysSpin.toFixed(1)}deg)`,
          pointerEvents: 'none',
        }}
      >
        {Array.from({ length: 24 }, (_, i) => {
          const deg = (i / 24) * 360;
          const color = i % 2 === 0 ? POP_BLUE : POP_ORANGE;
          return (
            <polygon
              key={i}
              points="-26,0 0,-1350 26,0"
              fill={color}
              transform={`rotate(${deg})`}
            />
          );
        })}
      </svg>

      {/* Bottom-left DeepSeek cameo */}
      {timeSec >= 63.52 && (
        <div
          style={{
            position: 'absolute',
            left: -10,
            bottom: -32,
            transform: `translateX(${interpolate(deepseekIn, [0, 1], [-420, 0]).toFixed(1)}px)`,
          }}
        >
          <PopCharacterCard
            assetPath="assets/demo/demo-02-deepseek-pop.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={460}
            height={500}
            rotateDeg={-5}
            shadowColor={POP_BLUE}
            anchorBottom
          />
        </div>
      )}

      {/* Bottom-right Claude cameo */}
      {timeSec >= 64.22 && (
        <div
          style={{
            position: 'absolute',
            right: -10,
            bottom: -32,
            transform: `translateX(${interpolate(claudeIn, [0, 1], [420, 0]).toFixed(1)}px)`,
          }}
        >
          <PopCharacterCard
            assetPath="assets/demo/demo-03-claude-pop.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={460}
            height={500}
            rotateDeg={5}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>
      )}

      {/* Center Pop Overload Gauge */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 295,
          width: 620,
          transform: `translateX(-50%) scale(${(isOverload ? 1 + 0.04 * beatImpulse : 1).toFixed(3)})`,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 20,
          padding: '12px 18px 16px',
          boxShadow: `10px 10px 0 ${isOverload ? POP_RED : POP_BLUE}`,
          zIndex: 4,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            fontFamily: POP_DISPLAY,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: 2,
          }}
        >
          <span
            style={{
              backgroundColor: isOverload ? POP_RED : POP_INK,
              color: '#FFFFFF',
              padding: '3px 12px',
              borderRadius: 8,
            }}
          >
            {isOverload ? 'OVERLOAD 999%!!' : 'LIMIT: チョウド / テキド'}
          </span>
          <span style={{ color: isOverload ? POP_RED : POP_INK }}>
            {isOverload ? 'MAX!!' : `${gaugeFillPct}%`}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 8,
            height: 26,
            backgroundColor: POP_INK,
            padding: 5,
            borderRadius: 10,
          }}
        >
          {Array.from({ length: segCount }, (_, idx) => {
            const lit = idx < activeSegs;
            const segColor =
              idx < 4 ? POP_BLUE : idx < 8 ? POP_ORANGE : POP_RED;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  borderRadius: 4,
                  backgroundColor: lit ? segColor : 'rgba(255,255,255,0.14)',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Live 60fps audio spectrum equalizers centered between corner cameos */}
      <div style={{ position: 'absolute', left: 440, right: 440, bottom: 76 }}>
        <AudioSpectrumBars
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          barCount={22}
          height={148}
        />
      </div>

      {/* Explosive Typography */}
      <div style={{ position: 'absolute', left: 86, top: 68 }}>
        <PopWordSticker
          text="「チョウド」や"
          enterFrame={absFrame - secToFrame(63.52)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={82}
          rotateDeg={-5}
          fromX={-300}
          fromY={0}
        />
      </div>

      <div style={{ position: 'absolute', right: 86, top: 118 }}>
        <PopWordSticker
          text="「テキド」"
          enterFrame={absFrame - secToFrame(64.22)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={90}
          rotateDeg={5}
          fromX={300}
          fromY={0}
        />
      </div>

      <div style={{ position: 'absolute', left: '50%', top: 412, transform: 'translateX(-50%)', zIndex: 6 }}>
        <PopWordSticker
          text="じゃまだ"
          enterFrame={absFrame - secToFrame(64.69)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={64}
          rotateDeg={-2}
          fromY={40}
        />
      </div>

      {timeSec >= 65.27 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '60%',
            zIndex: 12,
            transform: `translate(-50%, -50%) scale(${interpolate(
              popSpring(absFrame - secToFrame(65.27), 0, { damping: 10, stiffness: 320 }),
              [0, 1],
              [1.38, 1]
            ).toFixed(3)}) rotate(-3deg)`,
          }}
        >
          <ChromaticText
            text="足りない！"
            fontSize={146}
            splitPx={4 + 12 * kickImpulse}
            color="#FFFFFF"
            fontFamily={POP_SERIF}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 4: 65.78s - 69.58s | 君に不安定していたい　アイ・脳・ユー
 * ============================================================================ */
const Scene4AiNouYou: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  // Full-screen Poster Slams on アイ / 脳 / ユー
  if (timeSec >= 68.26 && timeSec < 68.66) {
    const f = absFrame - secToFrame(68.26);
    const sc = interpolate(popSpring(f, 0, { damping: 10, stiffness: 360 }), [0, 1], [1.32, 1]);
    return (
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ position: 'absolute', opacity: 0.25 }}>
          <PopSunburstWheel size={1150} rotationDeg={f * 2.5} primary="#FFFFFF" secondary={POP_CYAN} />
        </div>
        <div
          style={{
            fontSize: 310,
            fontWeight: 900,
            fontFamily: POP_SERIF,
            color: '#FFFFFF',
            WebkitTextStroke: `16px ${POP_INK}`,
            paintOrder: 'stroke fill',
            transform: `scale(${sc.toFixed(3)}) rotate(-4deg)`,
            filter: `drop-shadow(18px 18px 0 ${POP_INK})`,
          }}
        >
          アイ
        </div>
      </AbsoluteFill>
    );
  }

  if (timeSec >= 68.66 && timeSec < 68.93) {
    const f = absFrame - secToFrame(68.66);
    const sc = interpolate(popSpring(f, 0, { damping: 10, stiffness: 380 }), [0, 1], [1.34, 1]);
    return (
      <AbsoluteFill
        style={{
          backgroundColor: POP_ORANGE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AbsoluteFill
          style={{
            opacity: 0.24,
            backgroundImage: `radial-gradient(${POP_GOLD} 10px, transparent 10px)`,
            backgroundSize: '48px 48px',
          }}
        />
        <div
          style={{
            fontSize: 320,
            fontWeight: 900,
            fontFamily: POP_SERIF,
            color: POP_GOLD,
            WebkitTextStroke: `18px ${POP_INK}`,
            paintOrder: 'stroke fill',
            transform: `scale(${sc.toFixed(3)}) rotate(4deg)`,
            filter: `drop-shadow(18px 18px 0 ${POP_INK})`,
          }}
        >
          脳
        </div>
      </AbsoluteFill>
    );
  }

  if (timeSec >= 68.93) {
    const f = absFrame - secToFrame(68.93);
    const sc = interpolate(popSpring(f, 0, { damping: 11, stiffness: 320 }), [0, 1], [1.35, 1]);
    const ringScale = interpolate(f, [0, 26], [0.25, 2.1], { extrapolateRight: 'clamp' });
    const ringOpacity = interpolate(f, [0, 26], [0.95, 0], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill
        style={{
          backgroundColor: POP_INK,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: `24px solid #FFFFFF`,
            transform: `scale(${ringScale.toFixed(3)})`,
            opacity: ringOpacity,
          }}
        />
        <div style={{ transform: `scale(${sc.toFixed(3)})` }}>
          <ChromaticText
            text="ユー"
            fontSize={295}
            splitPx={Math.max(5, 24 - f * 0.9)}
            color="#FFFFFF"
            fontFamily={POP_SERIF}
          />
        </div>
      </AbsoluteFill>
    );
  }

  // 3D swaying "不安定" tilted stage (65.78s - 68.26s)
  const tiltY = Math.sin(sf * 0.11) * 7;
  const tiltX = Math.cos(sf * 0.09) * 3.5;
  const phrase = '不安定していたい';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: POP_CREAM,
        perspective: '1200px',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(1.06)`,
        }}
      >
        <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.22} />

        {/* Depth Parallax Cutout Layers */}
        <div style={{ position: 'absolute', left: 30 - tiltY * 6, bottom: -32 }}>
          <PopCharacterCard
            assetPath="assets/demo/demo-02-deepseek-pop.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={600}
            height={660}
            rotateDeg={-6}
            shadowColor={POP_BLUE}
            anchorBottom
          />
        </div>

        <div style={{ position: 'absolute', right: 30 + tiltY * 6, bottom: -32 }}>
          <PopCharacterCard
            assetPath="assets/demo/demo-03-claude-pop.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={600}
            height={660}
            rotateDeg={6}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>

        <div style={{ position: 'absolute', left: '50%', top: 120, transform: 'translateX(-50%)' }}>
          <PopWordSticker
            text="君に"
            enterFrame={absFrame - secToFrame(65.78)}
            bg={POP_INK}
            fg="#FFFFFF"
            fontSize={86}
            rotateDeg={-3}
            fromY={-90}
          />
        </div>

        {timeSec >= 66.24 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '46%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              gap: 10,
            }}
          >
            {Array.from(phrase).map((ch, idx) => {
              const charS = popSpring(absFrame - secToFrame(66.24), idx * 3, {
                damping: 10,
                stiffness: 260,
              });
              const bob = Math.sin(sf * 0.18 + idx * 0.9) * 16;
              const charRot = Math.cos(sf * 0.14 + idx) * 6;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: idx < 3 ? POP_BLUE : idx < 5 ? POP_ORANGE : '#FFFFFF',
                    color: idx < 5 ? '#FFFFFF' : POP_INK,
                    border: `6px solid ${POP_INK}`,
                    borderRadius: 18,
                    padding: '8px 14px',
                    boxShadow: `8px 8px 0 ${POP_INK}`,
                    fontSize: 72,
                    fontWeight: 900,
                    fontFamily: POP_SERIF,
                    transform: `translateY(${(bob + interpolate(charS, [0, 1], [120, 0])).toFixed(1)}px) rotate(${charRot.toFixed(1)}deg) scale(${interpolate(charS, [0, 1], [0.5, 1]).toFixed(3)})`,
                  }}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 5: 69.58s - 72.50s | 待ってこれはまだ　(恋愛NO！)
 * ============================================================================ */
const Scene5RenaiNo: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isNoPhase = timeSec >= 71.36;
  const phaseFrame = isNoPhase ? absFrame - secToFrame(71.36) : sf;
  const crossProg = isNoPhase ? clamp01((timeSec - 71.36) / 0.35) : 0;

  const chibiAsset = isNoPhase
    ? availableAssets['assets/demo/demo-04-chibi-chaos-b.png']
      ? 'assets/demo/demo-04-chibi-chaos-b.png'
      : availableAssets['assets/demo/demo-03-claude-pop.png']
        ? 'assets/demo/demo-03-claude-pop.png'
        : undefined
    : availableAssets['assets/demo/demo-04-chibi-chaos.png']
      ? 'assets/demo/demo-04-chibi-chaos.png'
      : availableAssets['assets/demo/demo-02-deepseek-pop.png']
        ? 'assets/demo/demo-02-deepseek-pop.png'
        : undefined;

  const recoilX = isNoPhase && phaseFrame < 10 ? Math.sin(phaseFrame * 2.2) * (10 - phaseFrame) * 2.2 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isNoPhase ? '#FFEBE8' : POP_CREAM,
        transform: `translateX(${recoilX.toFixed(1)}px)`,
      }}
    >
      <HazardTickerBar
        text="WAIT // CHOTTO MATTE // 恋愛脳?"
        frame={absFrame}
        top={42}
        bg={POP_INK}
        fg={POP_GOLD}
      />
      <HazardTickerBar
        text="HOLD ON // STOP RIGHT THERE //"
        frame={absFrame}
        bottom={78}
        bg={POP_BLUE}
        fg="#FFFFFF"
        speed={-4.5}
      />

      {/* Character Cutout */}
      <div
        style={{
          position: 'absolute',
          left: '29%',
          top: '52%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <PopCharacterCard
          assetPath={chibiAsset}
          availableAssets={availableAssets}
          fallbackKind={isNoPhase ? 'sunburst' : 'whale'}
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={820}
          height={660}
          rotateDeg={isNoPhase ? 4 : -4}
          shadowColor={isNoPhase ? POP_RED : POP_BLUE}
        />
      </div>

      {/* Call words on right */}
      {!isNoPhase && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 230,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 28,
          }}
        >
          <PopWordSticker
            text="待って"
            enterFrame={absFrame - secToFrame(69.61)}
            bg={POP_BLUE}
            fg="#FFFFFF"
            fontSize={92}
            rotateDeg={-3}
            fromX={160}
            fromY={0}
          />
          <PopWordSticker
            text="これは"
            enterFrame={absFrame - secToFrame(70.27)}
            bg="#FFFFFF"
            fg={POP_INK}
            fontSize={84}
            rotateDeg={2}
            fromX={180}
            fromY={0}
          />
          <PopWordSticker
            text="まだ"
            enterFrame={absFrame - secToFrame(70.86)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={96}
            rotateDeg={-4}
            fromX={200}
            fromY={0}
          />
        </div>
      )}

      {/* Explosive NO! block phase */}
      {isNoPhase && (
        <>
          <HazardTickerBar
            text="WARNING // RENAI NO! // BLOCKED!"
            frame={absFrame}
            top="22%"
            bg={POP_RED}
            fg="#FFFFFF"
            rotateDeg={-8}
            speed={6.5}
          />

          <div
            style={{
              position: 'absolute',
              right: 140,
              top: '51%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ position: 'absolute', opacity: 0.9 }}>
              <LiveSvgCross progress={crossProg} size={420} color={POP_RED} />
            </div>
            <div style={{ position: 'relative' }}>
              <PopWordSticker
                text={timeSec >= 72.05 ? '恋愛NO!!' : '恋愛NO！'}
                enterFrame={phaseFrame}
                bg={POP_RED}
                fg="#FFFFFF"
                fontSize={timeSec >= 72.05 ? 124 : 110}
                rotateDeg={beatFlip % 2 === 0 ? -7 : -4}
                fromY={-120}
                fontFamily={POP_SERIF}
              />
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 6: 72.50s - 75.47s | なんて言ってもほら　(恋愛脳！)
 * ============================================================================ */
const Scene6RenaiNouFinale: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isFinale = timeSec >= 74.19;
  const fFinale = Math.max(0, absFrame - secToFrame(74.19));
  const finaleS = popSpring(fFinale, 0, { damping: 10, stiffness: 260 });

  const swayAsset = pickTwoFrameAsset(
    'assets/demo/demo-01-sway.png',
    'assets/demo/demo-01-sway-b.png',
    availableAssets,
    beatFlip
  );

  // Deterministic pop confetti diamonds when (恋愛脳！) hits
  const rand = mulberry32(7419);
  const confetti = Array.from({ length: 22 }, (_, i) => {
    const ang = rand() * Math.PI * 2;
    const speed = 280 + rand() * 750;
    const size = 18 + rand() * 28;
    const color = [POP_BLUE, POP_CYAN, POP_ORANGE, POP_GOLD, POP_RED][i % 5];
    const t = fFinale / 60;
    const x = MV_WIDTH * 0.5 + Math.cos(ang) * speed * t;
    const y = MV_HEIGHT * 0.48 + Math.sin(ang) * speed * t + 180 * t * t;
    return { x, y, size, color, rot: t * 240 + i * 35 };
  });

  if (isFinale) {
    const heroScale = interpolate(finaleS, [0, 1], [1.45, 1]) + 0.04 * beatImpulse;
    return (
      <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
        {/* Alternating Cobalt/Tangerine sunburst rays */}
        <svg
          width={MV_WIDTH}
          height={MV_HEIGHT}
          viewBox="-960 -540 1920 1080"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.22,
            transform: `rotate(${(fFinale * 0.6).toFixed(1)}deg)`,
          }}
        >
          {Array.from({ length: 24 }, (_, i) => {
            const deg = (i / 24) * 360;
            const color = i % 2 === 0 ? POP_BLUE : POP_ORANGE;
            return (
              <polygon
                key={i}
                points="-36,0 0,-1300 36,0"
                fill={color}
                transform={`rotate(${deg})`}
              />
            );
          })}
        </svg>

        {/* Confetti shapes */}
        {confetti.map((c, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y,
              width: c.size,
              height: c.size,
              backgroundColor: c.color,
              border: `4px solid ${POP_INK}`,
              transform: `translate(-50%, -50%) rotate(${c.rot.toFixed(1)}deg)`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Corner Character Framing seated at bottom-left and bottom-right */}
        <div style={{ position: 'absolute', left: 16, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/demo/demo-02-deepseek-pop.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={560}
            height={610}
            rotateDeg={-5}
            shadowColor={POP_BLUE}
            anchorBottom
          />
        </div>

        <div style={{ position: 'absolute', right: 16, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/demo/demo-03-claude-pop.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={560}
            height={610}
            rotateDeg={5}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>

        {/* Colossal 200px Tri-Color Poster Lockup */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '36%',
            transform: `translate(-50%, -50%) rotate(-3deg) scale(${heroScale.toFixed(3)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            zIndex: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 12,
              fontSize: 198,
              fontWeight: 900,
              fontFamily: POP_SERIF,
              lineHeight: 1.0,
              WebkitTextStroke: `16px ${POP_INK}`,
              paintOrder: 'stroke fill',
              filter: `drop-shadow(16px 16px 0 ${POP_INK})`,
            }}
          >
            <span style={{ color: POP_BLUE }}>恋</span>
            <span style={{ color: POP_RED }}>愛</span>
            <span style={{ color: POP_ORANGE }}>脳！</span>
          </div>

          <div
            style={{
              backgroundColor: POP_INK,
              color: POP_CREAM,
              border: `5px solid ${POP_INK}`,
              borderRadius: 999,
              padding: '10px 36px',
              fontSize: 34,
              fontWeight: 900,
              fontFamily: POP_DISPLAY,
              letterSpacing: 5,
              boxShadow: `8px 8px 0 ${POP_GOLD}`,
            }}
          >
            DEEPSEEK × CLAUDE // POP TEGAKI DEMO
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Lead-in: なんて / 言っても / ほら
  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${POP_BLUE} 5px, transparent 5px), radial-gradient(${POP_ORANGE} 5px, transparent 5px)`,
          backgroundPosition: '0 0, 22px 22px',
          backgroundSize: '44px 44px',
          opacity: 0.16,
        }}
      />

      <div
        style={{
          position: 'absolute',
          right: 60,
          bottom: -26,
        }}
      >
        <PopCharacterCard
          assetPath={swayAsset}
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={880}
          height={760}
          rotateDeg={sf % 12 < 6 ? -2 : 2}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 100,
          top: 180,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 30,
        }}
      >
        <PopWordSticker
          text="なんて"
          enterFrame={absFrame - secToFrame(72.5)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={84}
          rotateDeg={-4}
          fromX={-160}
          fromY={0}
        />
        <PopWordSticker
          text="言っても"
          enterFrame={absFrame - secToFrame(72.96)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={92}
          rotateDeg={3}
          fromX={-180}
          fromY={0}
        />
        <PopWordSticker
          text="ほら"
          enterFrame={absFrame - secToFrame(73.73)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={106}
          rotateDeg={-5}
          fromX={-200}
          fromY={0}
        />
      </div>
    </AbsoluteFill>
  );
};
