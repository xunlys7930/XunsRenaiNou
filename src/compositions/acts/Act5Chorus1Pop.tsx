import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  AudioSpectrumBars,
  ChromaticText,
  FloatingRomanceParticles,
  HazardTickerBar,
  LiveSvgCross,
  LiveSvgHeart,
  POP_BLUE,
  POP_CREAM,
  POP_CYAN,
  POP_DISPLAY,
  POP_GOLD,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SANS,
  POP_SERIF,
  PerspectivePopGrid,
  PopCharacterCard,
  PopImpactSfxBadge,
  PopSunburstWheel,
  PopTransitionOverlay,
  PopWordSticker,
  PunTranslateCard,
  RadialSpectrumRing,
  StaggeredRenaiNouTitle,
  pickTwoFrameAsset,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import {
  MV_HEIGHT,
  MV_WIDTH,
  clamp01,
  mulberry32,
  secToFrame,
} from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

const CHORUS1_SCENE_STARTS = [
  57.3,
  60.28,
  63.5,
  65.78,
  69.58,
  72.5,
  75.41,
  78.49,
] as const;

interface Act5Chorus1PopProps {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
  /** Limit to Scenes 1..6 when rendered inside the 18s PopDemoSlice benchmark. */
  demoOnly?: boolean;
}

export const Act5Chorus1Pop: React.FC<Act5Chorus1PopProps> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  frameCurves,
  availableAssets,
  demoOnly = false,
}) => {
  const maxIndex = demoOnly ? 5 : CHORUS1_SCENE_STARTS.length - 1;
  let sceneIdx = 0;
  for (let i = maxIndex; i >= 0; i--) {
    if (timeSec >= CHORUS1_SCENE_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sceneStartFrame = secToFrame(CHORUS1_SCENE_STARTS[sceneIdx]);
  const sf = Math.max(0, absFrame - sceneStartFrame);
  const kickScale = 1 + 0.014 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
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
        {sceneIdx === 6 && (
          <Scene7SurfaceDeny
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 7 && (
          <Scene8SevereClimax
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
      </AbsoluteFill>

      {sceneIdx > 0 && (
        <PopTransitionOverlay
          sf={sf}
          kind={sceneIdx === 2 || sceneIdx === 4 || sceneIdx === 5 ? 'flash' : 'wipe'}
          color={sceneIdx % 2 === 1 ? POP_BLUE : POP_ORANGE}
        />
      )}
    </AbsoluteFill>
  );
};

/* SCENE 1: 57.30s - 60.28s | まわるまわる ふたりのフィーリン */
const Scene1Mawaru: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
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
  const callbackPush = interpolate(enter, [0, 1], [0.65, 1.04]) + (sf / 180) * 0.05;

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFF7EC' }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.3} />
      <FloatingRomanceParticles sf={sf} count={18} />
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

      <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={350} />

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -20,
          transform: `translateX(-50%) scale(${callbackPush.toFixed(3)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath={swayAsset}
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={1060}
          height={880}
          rotateDeg={beatFlip % 2 === 0 ? -2.5 : 2.5}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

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
        <div style={{ position: 'absolute', left: '50%', bottom: 108, transform: 'translateX(-50%)', zIndex: 10 }}>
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

/* SCENE 2: 60.28s - 63.50s | からまって沼ってるハート 君のせいだよ？ */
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
  const pushIn = interpolate(timeSec, [60.28, 63.5], [1, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK, transform: `scale(${pushIn.toFixed(4)})` }}>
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
        <div style={{ position: 'absolute', left: 60 + parallax * 0.7, bottom: -26 }}>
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
        <div style={{ position: 'absolute', right: 60 - parallax * 0.7, bottom: -26 }}>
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

      {/* Chorus 1 scatter crab removed: crab now follows 4-act main storyline */}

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

/* SCENE 3: 63.50s - 65.78s | 「チョウド」や「テキド」じゃまだ足りない！ */
const Scene3Tarinai: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  frameCurves: FrameCurves | null;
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
  const gaugeFillPct = isOverload ? 100 : Math.round(35 + gaugeProgress * 65);
  const segCount = 12;
  const activeSegs = isOverload ? segCount : Math.max(1, Math.round((gaugeFillPct / 100) * segCount));

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 4px, transparent 4px)',
          backgroundSize: '36px 36px',
          pointerEvents: 'none',
        }}
      />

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
        {Array.from({ length: 24 }, (_, i) => (
          <polygon
            key={i}
            points="-26,0 0,-1350 26,0"
            fill={i % 2 === 0 ? POP_BLUE : POP_ORANGE}
            transform={`rotate(${(i / 24) * 360})`}
          />
        ))}
      </svg>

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
            assetPath={
              availableAssets['assets/pop/pop-s1-overload-hearts.png']
                ? 'assets/pop/pop-s1-overload-hearts.png'
                : 'assets/demo/demo-02-deepseek-pop.png'
            }
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={520}
            height={560}
            rotateDeg={-5}
            shadowColor={POP_BLUE}
            anchorBottom
          />
        </div>
      )}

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
            assetPath={
              availableAssets['assets/pop/pop-s1-overload-hearts-b.png']
                ? 'assets/pop/pop-s1-overload-hearts-b.png'
                : 'assets/demo/demo-03-claude-pop.png'
            }
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={520}
            height={560}
            rotateDeg={5}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>
      )}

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
        <div style={{ display: 'flex', gap: 8, height: 26, backgroundColor: POP_INK, padding: 5, borderRadius: 10 }}>
          {Array.from({ length: segCount }, (_, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: 4,
                backgroundColor:
                  idx < activeSegs
                    ? idx < 4
                      ? POP_BLUE
                      : idx < 8
                        ? POP_ORANGE
                        : POP_RED
                    : 'rgba(255,255,255,0.14)',
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 440, right: 440, bottom: 76 }}>
        <AudioSpectrumBars
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          barCount={22}
          height={148}
        />
      </div>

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

/* SCENE 4: 65.78s - 69.58s | 君に不安定していたい アイ・脳・ユー */
const Scene4AiNouYou: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  if (timeSec >= 68.26 && timeSec < 68.66) {
    const f = absFrame - secToFrame(68.26);
    const sc = interpolate(popSpring(f, 0, { damping: 10, stiffness: 360 }), [0, 1], [1.32, 1]);
    return (
      <AbsoluteFill style={{ backgroundColor: POP_BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            transform: `translateY(-44px) scale(${sc.toFixed(3)}) rotate(-4deg)`,
            filter: `drop-shadow(18px 18px 0 ${POP_INK})`,
          }}
        >
          アイ
        </div>
        <div style={{ position: 'absolute', left: '50%', bottom: 112, transform: 'translateX(-50%)', zIndex: 16 }}>
          <PunTranslateCard variant="bar" timeSec={timeSec} absFrame={absFrame} />
        </div>
      </AbsoluteFill>
    );
  }

  if (timeSec >= 68.66 && timeSec < 68.93) {
    const f = absFrame - secToFrame(68.66);
    const sc = interpolate(popSpring(f, 0, { damping: 10, stiffness: 380 }), [0, 1], [1.34, 1]);
    return (
      <AbsoluteFill style={{ backgroundColor: POP_ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            transform: `translateY(-44px) scale(${sc.toFixed(3)}) rotate(4deg)`,
            filter: `drop-shadow(18px 18px 0 ${POP_INK})`,
          }}
        >
          脳
        </div>
        <div style={{ position: 'absolute', left: '50%', bottom: 112, transform: 'translateX(-50%)', zIndex: 16 }}>
          <PunTranslateCard variant="bar" timeSec={timeSec} absFrame={absFrame} />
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
      <AbsoluteFill style={{ backgroundColor: POP_INK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: '24px solid #FFFFFF',
            transform: `scale(${ringScale.toFixed(3)})`,
            opacity: ringOpacity,
          }}
        />
        <div style={{ transform: `translateY(-44px) scale(${sc.toFixed(3)})` }}>
          <ChromaticText text="ユー" fontSize={295} splitPx={Math.max(5, 24 - f * 0.9)} color="#FFFFFF" fontFamily={POP_SERIF} />
        </div>
        <div style={{ position: 'absolute', left: '50%', bottom: 112, transform: 'translateX(-50%)', zIndex: 16 }}>
          <PunTranslateCard variant="bar" timeSec={timeSec} absFrame={absFrame} />
        </div>
      </AbsoluteFill>
    );
  }

  const tiltY = Math.sin(sf * 0.11) * 7;
  const tiltX = Math.cos(sf * 0.09) * 3.5;
  const phrase = '不安定していたい';

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, perspective: '1200px' }}>
      <AbsoluteFill style={{ transform: `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(1.06)` }}>
        <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.22} />

        <div style={{ position: 'absolute', left: 30 - tiltY * 6, top: 130 + Math.sin(sf * 0.09) * 24 }}>
          <PopCharacterCard
            assetPath={
              availableAssets['assets/pop/pop-s2-unstable-float.png']
                ? 'assets/pop/pop-s2-unstable-float.png'
                : 'assets/demo/demo-02-deepseek-pop.png'
            }
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={580}
            height={740}
            rotateDeg={-6}
            shadowColor={POP_BLUE}
          />
        </div>

        <div style={{ position: 'absolute', right: 30 + tiltY * 6, top: 130 + Math.cos(sf * 0.09) * 24 }}>
          <PopCharacterCard
            assetPath={
              availableAssets['assets/pop/pop-s2-unstable-float-b.png']
                ? 'assets/pop/pop-s2-unstable-float-b.png'
                : 'assets/demo/demo-03-claude-pop.png'
            }
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={580}
            height={740}
            rotateDeg={6}
            shadowColor={POP_ORANGE}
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
          <div style={{ position: 'absolute', left: '50%', top: '46%', transform: 'translate(-50%, -50%)', display: 'flex', gap: 10 }}>
            {Array.from(phrase).map((ch, idx) => {
              const charS = popSpring(absFrame - secToFrame(66.24), idx * 3, { damping: 10, stiffness: 260 });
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

/* SCENE 5: 69.58s - 72.50s | 待ってこれはまだ (恋愛NO！) */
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
      : 'assets/demo/demo-03-claude-pop.png'
    : availableAssets['assets/demo/demo-04-chibi-chaos.png']
      ? 'assets/demo/demo-04-chibi-chaos.png'
      : 'assets/demo/demo-02-deepseek-pop.png';

  const recoilX = isNoPhase && phaseFrame < 10 ? Math.sin(phaseFrame * 2.2) * (10 - phaseFrame) * 2.2 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: isNoPhase ? '#FFEBE8' : POP_CREAM, transform: `translateX(${recoilX.toFixed(1)}px)` }}>
      <HazardTickerBar text="WAIT // CHOTTO MATTE // 恋愛脳?" frame={absFrame} top={42} bg={POP_INK} fg={POP_GOLD} />
      <HazardTickerBar text="HOLD ON // STOP RIGHT THERE //" frame={absFrame} bottom={78} bg={POP_BLUE} fg="#FFFFFF" speed={-4.5} />

      <div style={{ position: 'absolute', left: '29%', top: '52%', transform: 'translate(-50%, -50%)' }}>
        <PopCharacterCard
          assetPath={chibiAsset}
          availableAssets={availableAssets}
          fallbackKind={isNoPhase ? 'sunburst' : 'whale'}
          frame={absFrame}
          beatImpulse={beatImpulse}
          smearFrame={isNoPhase ? absFrame - secToFrame(71.36) : -1}
          width={820}
          height={660}
          rotateDeg={isNoPhase ? 4 : -4}
          shadowColor={isNoPhase ? POP_RED : POP_BLUE}
        />
      </div>

      {!isNoPhase && (
        <div style={{ position: 'absolute', right: 110, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 28 }}>
          <PopWordSticker text="待って" enterFrame={absFrame - secToFrame(69.61)} bg={POP_BLUE} fg="#FFFFFF" fontSize={92} rotateDeg={-3} fromX={160} fromY={0} />
          <PopWordSticker text="これは" enterFrame={absFrame - secToFrame(70.27)} bg="#FFFFFF" fg={POP_INK} fontSize={84} rotateDeg={2} fromX={180} fromY={0} />
          <PopWordSticker text="まだ" enterFrame={absFrame - secToFrame(70.86)} bg={POP_GOLD} fg={POP_INK} fontSize={96} rotateDeg={-4} fromX={200} fromY={0} />
        </div>
      )}

      {isNoPhase && (
        <>
          <HazardTickerBar text="WARNING // RENAI NO! // BLOCKED!" frame={absFrame} top="22%" bg={POP_RED} fg="#FFFFFF" rotateDeg={-8} speed={6.5} />
          <div style={{ position: 'absolute', left: 690, top: 210, zIndex: 15 }}>
            <PopImpactSfxBadge text="ドン!!" enterFrame={phaseFrame} rotateDeg={8} />
          </div>
          <div style={{ position: 'absolute', right: 140, top: '51%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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

/* SCENE 6: 72.50s - 75.41s | なんて言ってもほら (恋愛脳！) */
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
  const swayAsset = pickTwoFrameAsset('assets/demo/demo-01-sway.png', 'assets/demo/demo-01-sway-b.png', availableAssets, beatFlip);

  const rand = mulberry32(7419);
  const confetti = Array.from({ length: 22 }, (_, i) => {
    const ang = rand() * Math.PI * 2;
    const speed = 280 + rand() * 750;
    const size = 18 + rand() * 28;
    const color = [POP_BLUE, POP_CYAN, POP_ORANGE, POP_GOLD, POP_RED][i % 5];
    const t = fFinale / 60;
    return {
      x: MV_WIDTH * 0.5 + Math.cos(ang) * speed * t,
      y: MV_HEIGHT * 0.48 + Math.sin(ang) * speed * t + 180 * t * t,
      size,
      color,
      rot: t * 240 + i * 35,
    };
  });

  if (isFinale) {
    const heroScale = interpolate(finaleS, [0, 1], [1.45, 1]) + 0.04 * beatImpulse;
    return (
      <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
        <svg width={MV_WIDTH} height={MV_HEIGHT} viewBox="-960 -540 1920 1080" style={{ position: 'absolute', inset: 0, opacity: 0.22, transform: `rotate(${(fFinale * 0.6).toFixed(1)}deg)` }}>
          {Array.from({ length: 24 }, (_, i) => (
            <polygon key={i} points="-36,0 0,-1300 36,0" fill={i % 2 === 0 ? POP_BLUE : POP_ORANGE} transform={`rotate(${(i / 24) * 360})`} />
          ))}
        </svg>

        {confetti.map((c, idx) => (
          <div key={idx} style={{ position: 'absolute', left: c.x, top: c.y, width: c.size, height: c.size, backgroundColor: c.color, border: `4px solid ${POP_INK}`, transform: `translate(-50%, -50%) rotate(${c.rot.toFixed(1)}deg)`, pointerEvents: 'none' }} />
        ))}

        <div style={{ position: 'absolute', left: 16, bottom: -28 }}>
          <PopCharacterCard
            assetPath={
              availableAssets['assets/pop/pop-s1-overload-hearts.png']
                ? 'assets/pop/pop-s1-overload-hearts.png'
                : 'assets/demo/demo-02-deepseek-pop.png'
            }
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
            assetPath={
              availableAssets['assets/pop/pop-s1-overload-hearts-b.png']
                ? 'assets/pop/pop-s1-overload-hearts-b.png'
                : 'assets/demo/demo-03-claude-pop.png'
            }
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

        <div style={{ position: 'absolute', left: '50%', top: '36%', transform: 'translate(-50%, -50%) rotate(-3deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, zIndex: 10 }}>
          <StaggeredRenaiNouTitle
            absFrame={absFrame}
            charStartSecs={[74.194, 74.578, 75.071]}
            suffix="！"
            fontSize={198}
            colors={[POP_BLUE, POP_RED, POP_ORANGE]}
            beatImpulse={beatImpulse}
          />
          <div style={{ backgroundColor: POP_INK, color: POP_CREAM, border: `5px solid ${POP_INK}`, borderRadius: 999, padding: '10px 36px', fontSize: 34, fontWeight: 900, fontFamily: POP_DISPLAY, letterSpacing: 5, boxShadow: `8px 8px 0 ${POP_GOLD}` }}>
            DEEPSEEK × CLAUDE // RENAI NOU
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${POP_BLUE} 5px, transparent 5px), radial-gradient(${POP_ORANGE} 5px, transparent 5px)`, backgroundPosition: '0 0, 22px 22px', backgroundSize: '44px 44px', opacity: 0.16 }} />
      <div style={{ position: 'absolute', right: 60, bottom: -26 }}>
        <PopCharacterCard assetPath={swayAsset} availableAssets={availableAssets} fallbackKind="duo" frame={absFrame} beatImpulse={beatImpulse} width={880} height={760} rotateDeg={sf % 12 < 6 ? -2 : 2} shadowColor={POP_ORANGE} anchorBottom />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 180, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 30 }}>
        <PopWordSticker text="なんて" enterFrame={absFrame - secToFrame(72.5)} bg="#FFFFFF" fg={POP_INK} fontSize={84} rotateDeg={-4} fromX={-160} fromY={0} />
        <PopWordSticker text="言っても" enterFrame={absFrame - secToFrame(72.96)} bg={POP_BLUE} fg="#FFFFFF" fontSize={92} rotateDeg={3} fromX={-180} fromY={0} />
        <PopWordSticker text="ほら" enterFrame={absFrame - secToFrame(73.73)} bg={POP_ORANGE} fg="#FFFFFF" fontSize={106} rotateDeg={-5} fromX={-200} fromY={0} />
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 7: 75.41s - 78.49s | だって表面じゃまだ (恋愛NO！) */
const Scene7SurfaceDeny: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isNo = timeSec >= 77.3;
  const phaseF = isNo ? absFrame - secToFrame(77.3) : sf;
  const crossProg = isNo ? clamp01((timeSec - 77.3) / 0.35) : 0;

  if (isNo) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#FFEBE8' }}>
        <HazardTickerBar text="SURFACE DENIAL // RENAI NO! //" frame={absFrame} top={36} bg={POP_RED} fg="#FFFFFF" speed={7} />
        <HazardTickerBar text="BOOK SHIELD ACTIVE // NO!! //" frame={absFrame} bottom={78} bg={POP_INK} fg={POP_GOLD} speed={-6} />
        <div style={{ position: 'absolute', left: '30%', bottom: -26, transform: 'translateX(-50%)' }}>
          <PopCharacterCard
            assetPath={
              availableAssets['assets/pop/pop-s3-chorus-finale-duo.png']
                ? 'assets/pop/pop-s3-chorus-finale-duo.png'
                : 'assets/demo/demo-04-chibi-chaos-b.png'
            }
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            smearFrame={phaseF}
            width={860}
            height={720}
            rotateDeg={beatFlip % 2 === 0 ? 3 : -2}
            shadowColor={POP_RED}
            anchorBottom
          />
        </div>
        <div style={{ position: 'absolute', left: 680, top: 200, zIndex: 15 }}>
          <PopImpactSfxBadge text="ドン!!" enterFrame={phaseF} rotateDeg={-7} />
        </div>
        <div style={{ position: 'absolute', right: 140, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', opacity: 0.9 }}>
            <LiveSvgCross progress={crossProg} size={420} color={POP_RED} />
          </div>
          <PopWordSticker text="恋愛NO！" enterFrame={phaseF} bg={POP_RED} fg="#FFFFFF" fontSize={120} rotateDeg={-6} fromY={-100} fontFamily={POP_SERIF} />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <AbsoluteFill style={{ backgroundColor: POP_BLUE, clipPath: 'polygon(0 0, 52% 0, 48% 100%, 0 100%)' }} />
      <AbsoluteFill style={{ backgroundColor: POP_ORANGE, clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%)' }} />
      <div style={{ position: 'absolute', left: '50%', bottom: -26, transform: 'translateX(-50%)' }}>
        <PopCharacterCard
          assetPath={
            availableAssets['assets/pop/pop-s3-chorus-finale-duo.png']
              ? 'assets/pop/pop-s3-chorus-finale-duo.png'
              : 'assets/pop/pop-a3-unsaid-split.png'
          }
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={880}
          height={740}
          rotateDeg={0}
          shadowColor={POP_INK}
          anchorBottom
        />
      </div>
      <HazardTickerBar text="SURFACE LEVEL // STILL DENYING //" frame={absFrame} top={26} bg={POP_INK} fg={POP_CYAN} speed={5.5} />
      <div style={{ position: 'absolute', left: '50%', top: 118, transform: 'translateX(-50%)', display: 'flex', gap: 18 }}>
        <PopWordSticker text="だって" enterFrame={absFrame - secToFrame(75.44)} bg="#FFFFFF" fg={POP_INK} fontSize={74} rotateDeg={-3} />
        <PopWordSticker text="表面じゃ" enterFrame={absFrame - secToFrame(76.0)} bg={POP_GOLD} fg={POP_INK} fontSize={74} rotateDeg={2} />
        <PopWordSticker text="まだ" enterFrame={absFrame - secToFrame(76.7)} bg={POP_BLUE} fg="#FFFFFF" fontSize={78} rotateDeg={-2} />
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 8: 78.49s - 82.10s | ほんとは重度の (恋愛脳！) */
const Scene8SevereClimax: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isClimax = timeSec >= 80.68;
  const fClimax = Math.max(0, absFrame - secToFrame(80.68));
  const climaxS = popSpring(fClimax, 0, { damping: 10, stiffness: 260 });

  const rand = mulberry32(8068);
  const confetti = Array.from({ length: 24 }, (_, i) => {
    const ang = rand() * Math.PI * 2;
    const speed = 260 + rand() * 780;
    const size = 18 + rand() * 28;
    const color = [POP_BLUE, POP_CYAN, POP_ORANGE, POP_GOLD, POP_RED][i % 5];
    const t = fClimax / 60;
    return {
      x: MV_WIDTH * 0.5 + Math.cos(ang) * speed * t,
      y: MV_HEIGHT * 0.45 + Math.sin(ang) * speed * t + 180 * t * t,
      size,
      color,
      rot: t * 240 + i * 35,
    };
  });

  if (isClimax) {
    const heroScale = interpolate(climaxS, [0, 1], [1.42, 1]) + 0.04 * beatImpulse;
    return (
      <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
        <svg width={MV_WIDTH} height={MV_HEIGHT} viewBox="-960 -540 1920 1080" style={{ position: 'absolute', inset: 0, opacity: 0.24, transform: `rotate(${(fClimax * 0.7).toFixed(1)}deg)` }}>
          {Array.from({ length: 24 }, (_, i) => (
            <polygon key={i} points="-34,0 0,-1300 34,0" fill={i % 2 === 0 ? POP_BLUE : POP_ORANGE} transform={`rotate(${(i / 24) * 360})`} />
          ))}
        </svg>
        {confetti.map((c, idx) => (
          <div key={idx} style={{ position: 'absolute', left: c.x, top: c.y, width: c.size, height: c.size, backgroundColor: c.color, border: `4px solid ${POP_INK}`, transform: `translate(-50%, -50%) rotate(${c.rot.toFixed(1)}deg)`, pointerEvents: 'none' }} />
        ))}
        <div style={{ position: 'absolute', left: '50%', bottom: -26, transform: 'translateX(-50%)' }}>
          <PopCharacterCard
            assetPath={
              availableAssets['assets/pop/pop-s3-chorus-finale-duo-b.png']
                ? 'assets/pop/pop-s3-chorus-finale-duo-b.png'
                : pickTwoFrameAsset('assets/demo/demo-01-sway.png', 'assets/demo/demo-01-sway-b.png', availableAssets, beatFlip)
            }
            availableAssets={availableAssets}
            fallbackKind="duo"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={940}
            height={780}
            rotateDeg={beatFlip % 2 === 0 ? -2 : 2}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>
        <div style={{ position: 'absolute', left: '50%', top: '20%', transform: 'translate(-50%, -50%) rotate(-3deg)', zIndex: 12 }}>
          <StaggeredRenaiNouTitle
            absFrame={absFrame}
            charStartSecs={[80.684, 81.153, 81.621]}
            suffix="！"
            fontSize={196}
            colors={[POP_BLUE, POP_RED, POP_ORANGE]}
            beatImpulse={beatImpulse}
          />
        </div>
      </AbsoluteFill>
    );
  }

  const approach = clamp01((timeSec - 78.49) / (80.68 - 78.49)) * 75;
  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_RED} opacity={0.22} />
      <div style={{ position: 'absolute', left: 30 + approach, top: 140 + Math.sin(sf * 0.1) * 18 }}>
        <PopCharacterCard
          assetPath={
            availableAssets['assets/pop/pop-s2-unstable-float.png']
              ? 'assets/pop/pop-s2-unstable-float.png'
              : 'assets/pop/pop-a1-bowl-panic-b.png'
          }
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={560}
          height={700}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
        />
      </div>
      <div style={{ position: 'absolute', right: 30 + approach, top: 140 + Math.cos(sf * 0.1) * 18 }}>
        <PopCharacterCard
          assetPath={
            availableAssets['assets/pop/pop-s2-unstable-float-b.png']
              ? 'assets/pop/pop-s2-unstable-float-b.png'
              : 'assets/pop/pop-a2-eye-contact-freeze.png'
          }
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={560}
          height={700}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
        />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 108, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ backgroundColor: POP_RED, color: '#FFFFFF', border: `5px solid ${POP_INK}`, borderRadius: 16, padding: '8px 26px', fontFamily: POP_DISPLAY, fontSize: 30, letterSpacing: 3, boxShadow: `8px 8px 0 ${POP_GOLD}` }}>
          CRITICAL DIAGNOSIS // 999%
        </div>
        <PopWordSticker text="ほんとは" enterFrame={absFrame - secToFrame(78.52)} bg="#FFFFFF" fg={POP_INK} fontSize={84} rotateDeg={-3} />
        <PopWordSticker text="重度の" enterFrame={absFrame - secToFrame(79.45)} bg={POP_ORANGE} fg="#FFFFFF" fontSize={106} rotateDeg={3} fontFamily={POP_SERIF} />
      </div>
    </AbsoluteFill>
  );
};
