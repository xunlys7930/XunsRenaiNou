import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  ChromaticText,
  FloatingRomanceParticles,
  HazardTickerBar,
  LiveSvgCross,
  LiveSvgHeart,
  MiniCrabMascot,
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
  PopTransitionOverlay,
  PopWordSticker,
  PunTranslateCard,
  RadialSpectrumRing,
  StaggeredRenaiNouTitle,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

interface Act8Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}

const ACT8_STARTS = [
  121.75, 124.65, 132.62, 138.67, 145.01, 151.05, 153.7, 160.34, 166.2,
] as const;

const RAY_COLORS_WARM = [
  'rgba(255, 183, 3, 0.24)',
  'rgba(76, 201, 240, 0.16)',
  'rgba(255, 106, 43, 0.2)',
  'rgba(31, 111, 235, 0.16)',
] as const;

const SoftRayBackdrop: React.FC<{
  rotationDeg: number;
  colors?: readonly string[];
  rayCount?: number;
}> = ({ rotationDeg, colors = RAY_COLORS_WARM, rayCount = 24 }) => {
  const step = 360 / rayCount;
  return (
    <div
      style={{
        position: 'absolute',
        left: '-35%',
        top: '-45%',
        width: '170%',
        height: '190%',
        pointerEvents: 'none',
        transform: `rotate(${rotationDeg.toFixed(2)}deg)`,
      }}
    >
      <svg viewBox="-100 -100 200 200" width="100%" height="100%">
        {Array.from({ length: rayCount }, (_, idx) => {
          if (idx % 2 === 1) return null;
          const a0 = (idx * step * Math.PI) / 180;
          const a1 = ((idx * step + step * 0.65) * Math.PI) / 180;
          const x1 = Math.cos(a0) * 140;
          const y1 = Math.sin(a0) * 140;
          const x2 = Math.cos(a1) * 140;
          const y2 = Math.sin(a1) * 140;
          return (
            <polygon
              key={idx}
              points={`0,0 ${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}`}
              fill={colors[(idx / 2) % colors.length]}
            />
          );
        })}
      </svg>
    </div>
  );
};

const PopSparkBurst: React.FC<{
  sf: number;
  count?: number;
  palette?: readonly string[];
  radiusBase?: number;
}> = ({
  sf,
  count = 16,
  palette = [POP_BLUE, POP_ORANGE, POP_GOLD, POP_RED, POP_CYAN],
  radiusBase = 420,
}) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2 + 0.21;
      const dist = radiusBase + ((idx * 73) % 240) + Math.sin(sf * 0.08 + idx) * 26;
      const cx = 960 + Math.cos(angle) * dist;
      const cy = 480 + Math.sin(angle) * (dist * 0.62);
      const scale = 0.72 + ((idx * 19) % 45) / 100 + Math.sin(sf * 0.14 + idx * 1.3) * 0.15;
      const color = palette[idx % palette.length];
      const isHeart = idx % 3 === 0;
      return (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: cx,
            top: cy,
            transform: `translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${((idx * 29 + sf * 1.6) % 360).toFixed(1)}deg)`,
          }}
        >
          {isHeart ? (
            <svg width="36" height="36" viewBox="0 0 36 36">
              <path
                d="M18 31 C10 24 4 19 4 12 C4 7.5 7.5 4 12 4 C14.8 4 16.9 5.5 18 7.5 C19.1 5.5 21.2 4 24 4 C28.5 4 32 7.5 32 12 C32 19 26 24 18 31 Z"
                fill={color}
                stroke={POP_INK}
                strokeWidth="3"
              />
            </svg>
          ) : (
            <svg width="34" height="34" viewBox="0 0 34 34">
              <path
                d="M17 2 L21 13 L32 17 L21 21 L17 32 L13 21 L2 17 L13 13 Z"
                fill={color}
                stroke={POP_INK}
                strokeWidth="2.8"
              />
            </svg>
          )}
        </div>
      );
    })}
  </AbsoluteFill>
);

export const Act8BridgeClimaxPop: React.FC<Act8Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  frameCurves,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = ACT8_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= ACT8_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(ACT8_STARTS[sceneIdx]));
  const kickScale = 1 + 0.015 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${kickScale.toFixed(4)})` }}>
        {sceneIdx === 0 && (
          <Scene0BoundaryReach
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 1 && (
          <Scene1CheerAndTea
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 2 && (
          <Scene2EmptyBowlQuiet
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 3 && (
          <Scene3CloseTeaseReversal
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 4 && (
          <Scene4ConfessionEmbrace
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 5 && (
          <Scene5KadoJuudoOverload
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 6 && (
          <Scene6UnstableEncore
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 7 && (
          <Scene7CallResponseRound
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            round={1}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 8 && (
          <Scene8FinalClimaxHeart
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
      </AbsoluteFill>

      {sceneIdx > 0 && (
        <PopTransitionOverlay
          sf={sf}
          kind={
            sceneIdx === 2
              ? 'fade'
              : sceneIdx === 3
                ? 'iris-heart'
                : sceneIdx === 4 || sceneIdx === 7 || sceneIdx === 8
                  ? 'flash'
                  : 'wipe'
          }
          color={
            sceneIdx === 2
              ? '#1A1E33'
              : sceneIdx === 3
                ? '#FF5C8A'
                : sceneIdx % 2 === 0
                  ? POP_ORANGE
                  : POP_BLUE
          }
        />
      )}
    </AbsoluteFill>
  );
};

/* 121.75s - 124.65s (jp-045): 君との 境界 融かしたい (オーイェー！) */
const Scene0BoundaryReach: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const crackProgress = interpolate(timeSec, [122.38, 123.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const reachCloser = interpolate(timeSec, [122.87, 124.2], [0, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ohYeahSf = absFrame - secToFrame(123.92);
  const shardColors = [POP_BLUE, POP_ORANGE, POP_GOLD, POP_CYAN, '#FFFFFF'] as const;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      {/* Left Blue / Right Orange Split */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '50%',
          height: '100%',
          backgroundColor: '#E5F0FF',
          borderRight: crackProgress < 0.35 ? `8px solid ${POP_INK}` : 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: '50%',
          height: '100%',
          backgroundColor: '#FFF0E2',
        }}
      />
      <PerspectivePopGrid
        frame={absFrame}
        beatImpulse={beatImpulse}
        accent="rgba(20, 23, 36, 0.25)"
      />

      {/* Center Hand-Inked Jagged Crack & Shattered Shards */}
      {crackProgress > 0 && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <svg
            viewBox="0 0 1920 1080"
            width="100%"
            height="100%"
            style={{ opacity: Math.max(0.15, 1 - crackProgress * 0.7) }}
          >
            <polyline
              points="960,40 932,190 988,330 924,490 996,650 940,810 968,960"
              fill="none"
              stroke={POP_INK}
              strokeWidth={10 + crackProgress * 12}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {Array.from({ length: 12 }, (_, idx) => {
            const side = idx % 2 === 0 ? -1 : 1;
            const spread = crackProgress * (140 + ((idx * 53) % 180));
            const sx = 960 + side * spread;
            const sy = 150 + idx * 65 + Math.sin(sf * 0.1 + idx) * 14;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: sx,
                  top: sy,
                  width: 34,
                  height: 24,
                  backgroundColor: shardColors[idx % shardColors.length],
                  border: `4px solid ${POP_INK}`,
                  clipPath: 'polygon(12% 0%, 100% 25%, 78% 100%, 0% 72%)',
                  transform: `translate(-50%, -50%) rotate(${(idx * 37 + crackProgress * 110).toFixed(1)}deg) scale(${(0.8 + crackProgress * 0.5).toFixed(2)})`,
                  opacity: interpolate(crackProgress, [0, 0.25, 1], [0, 1, 0.85]),
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Left DeepSeek reaching rightward */}
      <div
        style={{
          position: 'absolute',
          left: Math.round(120 + reachCloser),
          bottom: 108,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c1-boundary-reach.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={720}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Right Claude empty-handed reaching leftward */}
      <div
        style={{
          position: 'absolute',
          right: Math.round(120 + reachCloser),
          bottom: 108,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c1-boundary-reach-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={720}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* Top Word Stickers */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <PopWordSticker
          text="君との"
          enterFrame={absFrame - secToFrame(121.75)}
          bg="#FFFFFF"
          fg={POP_BLUE}
          fontSize={58}
          rotateDeg={-3}
        />
        <PopWordSticker
          text="境界"
          enterFrame={absFrame - secToFrame(122.38)}
          bg={POP_INK}
          fg={POP_GOLD}
          fontSize={68}
          rotateDeg={2}
        />
        <PopWordSticker
          text="融かしたい"
          enterFrame={absFrame - secToFrame(122.87)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={64}
          rotateDeg={-2}
        />
      </div>

      {/* 123.92s Gold Pop Stamp */}
      {ohYeahSf >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '54%',
            transform: `translate(-50%, -50%) scale(${interpolate(popSpring(ohYeahSf, 0, { damping: 10, stiffness: 320 }), [0, 1], [0.4, 1.05]).toFixed(3)}) rotate(-5deg)`,
          }}
        >
          <ChromaticText text="オーイェー!!" fontSize={106} splitPx={9} color={POP_GOLD} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 124.65s - 132.62s (jp-046..047): Q版打call & 递热茶 */
const Scene1CheerAndTea: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isOshitai = timeSec >= 127.88;
  const fadeToQuiet = interpolate(timeSec, [131.76, 132.62], [0, 0.72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: isOshitai ? '#FFF6DB' : POP_CREAM }}>
      <SoftRayBackdrop
        rotationDeg={(absFrame * 0.45) % 360}
        colors={
          isOshitai
            ? ['rgba(255, 183, 3, 0.28)', 'rgba(255, 106, 43, 0.22)']
            : ['rgba(31, 111, 235, 0.16)', 'rgba(255, 183, 3, 0.18)']
        }
      />
      <PerspectivePopGrid
        frame={absFrame}
        beatImpulse={beatImpulse}
        accent={isOshitai ? 'rgba(255, 106, 43, 0.3)' : 'rgba(31, 111, 235, 0.28)'}
      />
      <PopSparkBurst sf={sf} count={14} radiusBase={460} />

      {/* Left Chibi DeepSeek Cheering */}
      <div
        style={{
          position: 'absolute',
          left: 115,
          bottom: 118,
          transform: `translateY(${(-Math.abs(Math.sin(sf * 0.18)) * 22).toFixed(1)}px) scale(${isOshitai ? 0.98 : 1.04})`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c2-ego-cheer-tea.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={700}
          rotateDeg={-2}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Right Chibi Claude + Tea + Crab */}
      <div
        style={{
          position: 'absolute',
          right: 115,
          bottom: 118,
          transform: `scale(${isOshitai ? 1.06 : 0.96})`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c2-ego-cheer-tea-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={700}
          rotateDeg={2}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* Top Kinetic Typography */}
      {!isOshitai ? (
        <div
          style={{
            position: 'absolute',
            top: 54,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 20,
          }}
        >
          <PopWordSticker
            text="ハウトゥーシー"
            enterFrame={absFrame - secToFrame(124.65)}
            bg="#FFFFFF"
            fg={POP_BLUE}
            fontSize={54}
            rotateDeg={-2}
          />
          <PopWordSticker
            text="エゴってるままで"
            enterFrame={absFrame - secToFrame(126.42)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={54}
            rotateDeg={2}
          />
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 42,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <PopWordSticker
            text="「推したい」をしたい"
            enterFrame={absFrame - secToFrame(127.88)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={62}
            rotateDeg={-1.5}
          />
          {timeSec >= 130.47 && (
            <ChromaticText text="究愛本能!!" fontSize={94} splitPx={9} color={POP_RED} />
          )}
        </div>
      )}

      {/* Smooth Breath-In Dimming Before Quiet Bridge */}
      {fadeToQuiet > 0 && (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(26, 30, 51, ${fadeToQuiet.toFixed(3)})`, pointerEvents: 'none' }}
        />
      )}
    </AbsoluteFill>
  );
};

/* 132.62s - 138.67s (jp-048..049): 静谧空碗与空手温柔走近 */
const Scene2EmptyBowlQuiet: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, frameCurves, availableAssets }) => {
  const isDuoJoin = timeSec >= 135.56;
  const joinProgress = interpolate(timeSec, [135.56, 136.45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const deepSeekX = interpolate(joinProgress, [0, 1], [590, 260]);
  const floatY = Math.sin(sf * 0.045) * 6;
  const quietPush = isDuoJoin
    ? interpolate(timeSec, [135.56, 138.67], [1.07, 1.15], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : interpolate(timeSec, [132.62, 135.56], [1, 1.09], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1E33', transform: `scale(${quietPush.toFixed(4)})` }}>
      {/* Soft Midnight Radial Glow */}
      <AbsoluteFill
        style={{
          background: isDuoJoin
            ? 'radial-gradient(circle at 60% 46%, rgba(255, 183, 3, 0.28) 0%, rgba(26, 30, 51, 0) 64%)'
            : 'radial-gradient(circle at 50% 48%, rgba(76, 201, 240, 0.18) 0%, rgba(26, 30, 51, 0) 54%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Low-Opacity Spectrum Ring */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          transform: 'translate(-50%, -50%)',
          opacity: 0.26,
          pointerEvents: 'none',
        }}
      >
        <RadialSpectrumRing
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          radius={310}
          bars={44}
        />
      </div>

      {/* Deterministic Gentle Stars */}
      {Array.from({ length: 14 }, (_, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: `${8 + ((idx * 17) % 84)}%`,
            top: `${12 + ((idx * 23) % 64)}%`,
            width: idx % 3 === 0 ? 12 : 8,
            height: idx % 3 === 0 ? 12 : 8,
            borderRadius: '50%',
            backgroundColor: idx % 2 === 0 ? POP_CYAN : POP_GOLD,
            opacity: 0.35 + Math.sin(sf * 0.06 + idx) * 0.25,
          }}
        />
      ))}

      {/* DeepSeek Quietly Hugging Empty Bowl (Cam 1 -> tighter Cam 2 after 135.56s) */}
      <div
        style={{
          position: 'absolute',
          left: Math.round(deepSeekX),
          bottom: 108,
          transform: `translateY(${floatY.toFixed(2)}px)`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c3-empty-bowl-quiet.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={0}
          motionMode="tender"
          breathPhase={0}
          cropScale={isDuoJoin ? 1.1 : 1}
          cropOrigin="50% 34%"
          width={740}
          height={700}
          shadowColor="rgba(76, 201, 240, 0.55)"
          anchorBottom
        />
      </div>

      {/* Claude Gently Approaching Empty-Handed (Cam 2 close medium) */}
      {isDuoJoin && (
        <div
          style={{
            position: 'absolute',
            right: Math.round(interpolate(joinProgress, [0, 1], [60, 240])),
            bottom: 108,
            opacity: joinProgress,
            transform: `translateY(${(-floatY * 0.8).toFixed(2)}px)`,
          }}
        >
          <PopCharacterCard
            assetPath="assets/pop/pop-c3-empty-bowl-quiet-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={0}
            motionMode="tender"
            breathPhase={1.9}
            cropScale={1.1}
            cropOrigin="50% 34%"
            width={740}
            height={700}
            shadowColor="rgba(255, 183, 3, 0.55)"
            anchorBottom
          />
        </div>
      )}

      {/* Center Soft Heart Draw */}
      {isDuoJoin && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: 0.92,
          }}
        >
          <LiveSvgHeart
            progress={interpolate(absFrame - secToFrame(135.65), [0, 30], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
            size={150}
            color={POP_GOLD}
          />
        </div>
      )}

      {/* Top Poetic Serif Lyrics */}
      <div
        style={{
          position: 'absolute',
          top: 62,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {!isDuoJoin ? (
          <>
            <PopWordSticker
              text="カラでまわる"
              enterFrame={absFrame - secToFrame(132.62)}
              bg="rgba(255,255,255,0.94)"
              fg={POP_INK}
              fontSize={50}
              fontFamily={POP_SERIF}
            />
            <PopWordSticker
              text="あたしのフィーリン"
              enterFrame={absFrame - secToFrame(133.94)}
              bg={POP_BLUE}
              fg="#FFFFFF"
              fontSize={50}
              fontFamily={POP_SERIF}
            />
          </>
        ) : (
          <>
            <PopWordSticker
              text="いまだって"
              enterFrame={absFrame - secToFrame(135.65)}
              bg="rgba(255,255,255,0.94)"
              fg={POP_INK}
              fontSize={46}
              fontFamily={POP_SERIF}
            />
            <PopWordSticker
              text="沼ってるハート"
              enterFrame={absFrame - secToFrame(136.41)}
              bg={POP_RED}
              fg="#FFFFFF"
              fontSize={46}
              fontFamily={POP_SERIF}
            />
            <PopWordSticker
              text="かなりイタいけど"
              enterFrame={absFrame - secToFrame(137.37)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={46}
              fontFamily={POP_SERIF}
            />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* 138.67s - 145.01s (jp-050..051): 大小姐反客为主贴脸挑逗 -> ユー 悩 ミー？ */
const Scene3CloseTeaseReversal: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, availableAssets }) => {
  const isLaughPhase = timeSec >= 141.06 && timeSec < 143.2;
  const isImpactPhase = timeSec >= 143.2;
  const pushScale = interpolate(timeSec, [138.67, 143.2], [1.04, 1.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const whiteFlash = interpolate(timeSec, [144.8, 145.01], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showSoftTicker = timeSec >= 139.95;
  const tickerSlide = showSoftTicker
    ? interpolate(popSpring(absFrame - secToFrame(139.95), 0, { damping: 14, stiffness: 200 }), [0, 1], [-80, 0])
    : -80;

  if (isImpactPhase) {
    const impactScale = interpolate(timeSec, [143.2, 144.8], [1.1, 1.16], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const stampF = absFrame - secToFrame(144.35);
    const stampShake =
      stampF >= 0 && stampF < 5 ? Math.sin(stampF * 2.5) * (1 - stampF / 5) * 7 : 0;
    const tiltS =
      stampF >= 0
        ? popSpring(stampF, 0, { damping: 10, stiffness: 280, mass: 0.6 })
        : 0;
    const duoTilt = -2.8 * tiltS;

    return (
      <AbsoluteFill style={{ backgroundColor: '#1B1120' }}>
        <SoftRayBackdrop
          rotationDeg={(absFrame * 0.6) % 360}
          colors={['rgba(255, 92, 138, 0.2)', 'rgba(255, 183, 3, 0.14)']}
        />
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 56%, rgba(255, 92, 138, 0.34) 0%, rgba(27, 17, 32, 0) 62%)',
            pointerEvents: 'none',
          }}
        />

        {/* Keep chin-lift tease duo visible under spotlight + spring head-tilt on stamp */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 108,
            transform: `translateX(-50%) translateX(${stampShake.toFixed(1)}px) rotate(${duoTilt.toFixed(2)}deg) scale(${impactScale.toFixed(3)})`,
            transformOrigin: '50% 75%',
          }}
        >
          <PopCharacterCard
            assetPath="assets/pop/pop-c4-close-tease-duo-b.png"
            availableAssets={availableAssets}
            fallbackKind="duo"
            frame={absFrame}
            beatImpulse={0}
            motionMode="tender"
            cropScale={1.08}
            cropOrigin="50% 34%"
            width={1020}
            height={700}
            shadowColor={POP_RED}
            anchorBottom
          />
        </div>

        {/* M11 K2 Core Highlight: PunTranslateCard in safe top area */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 38,
            transform: 'translateX(-50%)',
            zIndex: 18,
          }}
        >
          <PunTranslateCard variant="card" timeSec={timeSec} absFrame={absFrame} />
        </div>

        {whiteFlash > 0 && (
          <AbsoluteFill
            style={{ backgroundColor: `rgba(255, 255, 255, ${whiteFlash.toFixed(3)})`, pointerEvents: 'none' }}
          />
        )}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FFF1F4',
        backgroundImage:
          'repeating-linear-gradient(-25deg, #FFF1F4 0 42px, #FFE2EA 42px 84px)',
      }}
    >
      {/* Warm Pink Spotlight Glow focusing on Claude's hand & DeepSeek's expression */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 92, 138, 0.24) 0%, rgba(255, 241, 244, 0) 60%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top English ticker stays hidden for the first ~1.3s so audience catches the hand & blush first */}
      {showSoftTicker && (
        <div style={{ opacity: 0.72, transform: `translateY(${tickerSlide.toFixed(1)}px)` }}>
          <HazardTickerBar
            text="HEARTBEAT OVERLOAD // CLOSE-UP"
            frame={absFrame}
            bg={POP_RED}
            fg="#FFFFFF"
            top="0%"
          />
        </div>
      )}

      {isLaughPhase && <PopSparkBurst sf={sf} count={14} palette={[POP_RED, POP_GOLD, POP_CYAN]} />}

      {/* Centered Close-Up Duo with tender motion (no mechanical 15f wobble) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 108,
          transform: `translateX(-50%) scale(${pushScale.toFixed(3)})`,
          transformOrigin: '50% 75%',
        }}
      >
        <PopCharacterCard
          assetPath={
            isLaughPhase
              ? 'assets/pop/pop-c4-close-tease-duo-b.png'
              : 'assets/pop/pop-c4-close-tease-duo.png'
          }
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={0}
          motionMode="tender"
          cropScale={1.08}
          cropOrigin="50% 34%"
          width={1020}
          height={700}
          shadowColor={POP_RED}
          anchorBottom
        />
      </div>

      {/* Top-Side Kinetic Stamps tucked clear of faces */}
      {!isLaughPhase ? (
        <>
          <div style={{ position: 'absolute', left: 72, top: 120 }}>
            <PopWordSticker
              text="ダメ!!"
              enterFrame={absFrame - secToFrame(138.68)}
              bg={POP_RED}
              fg="#FFFFFF"
              fontSize={56}
              rotateDeg={-8}
            />
          </div>
          <div style={{ position: 'absolute', right: 72, top: 126 }}>
            <PopWordSticker
              text="ダメ押したい!"
              enterFrame={absFrame - secToFrame(139.81)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={54}
              rotateDeg={6}
            />
          </div>
        </>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 96,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <PopWordSticker
            text="君でやまない脳内"
            enterFrame={absFrame - secToFrame(141.1)}
            bg="#FFFFFF"
            fg={POP_RED}
            fontSize={62}
            rotateDeg={-2}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 145.01s - 151.05s (jp-052..053): 三段特写递进（十指相扣 -> 贴脸对视 -> 紧紧相拥大爆发） */
const Scene4ConfessionEmbrace: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isFaceClose = timeSec >= 147.6 && timeSec < 150.28;
  const isEmbrace = timeSec >= 150.28;
  const flashSprint =
    timeSec >= 149.89 && timeSec < 150.28
      ? interpolate(timeSec, [149.89, 150.28], [0, 0.85])
      : timeSec >= 150.28 && timeSec < 150.52
        ? interpolate(timeSec, [150.28, 150.52], [0.95, 0])
        : 0;
  const embraceSf = absFrame - secToFrame(150.28);
  const embracePop =
    embraceSf >= 0
      ? interpolate(popSpring(embraceSf, 0, { damping: 9, stiffness: 310 }), [0, 1], [0.85, 1.09])
      : isFaceClose
        ? interpolate(timeSec, [147.6, 150.28], [1.08, 1.14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : interpolate(timeSec, [145.01, 147.6], [1.06, 1.13], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: isEmbrace ? '#FFF6E8' : POP_CREAM }}>
      <SoftRayBackdrop rotationDeg={(absFrame * (isEmbrace ? 1.1 : 0.45)) % 360} />
      <PopSparkBurst sf={sf} count={isEmbrace ? 24 : 14} radiusBase={isEmbrace ? 410 : 480} />

      {/* Centered Confession (smooth frameless push-in) -> Full Embrace Duo */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 108,
          transform: `translateX(-50%) scale(${embracePop.toFixed(3)})`,
          transformOrigin: isEmbrace ? '50% 80%' : isFaceClose ? '50% 35%' : '50% 68%',
        }}
      >
        <PopCharacterCard
          assetPath={
            isEmbrace
              ? 'assets/pop/pop-c5-confession-embrace-b.png'
              : 'assets/pop/pop-c5-confession-embrace.png'
          }
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={isEmbrace ? beatImpulse : 0}
          motionMode={isEmbrace ? 'pop' : 'tender'}
          cropScale={1}
          width={isEmbrace ? 1080 : 980}
          height={isEmbrace ? 760 : 690}
          shadowColor={isEmbrace ? POP_ORANGE : POP_BLUE}
          anchorBottom
        />
      </div>

      {!isEmbrace ? (
        <div
          style={{
            position: 'absolute',
            top: 52,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          <PopWordSticker
            text="超えてみせて"
            enterFrame={absFrame - secToFrame(145.07)}
            bg="#FFFFFF"
            fg={POP_BLUE}
            fontSize={48}
            rotateDeg={-2}
          />
          <PopWordSticker
            text="ふたりのシークレット"
            enterFrame={absFrame - secToFrame(146.23)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={48}
            rotateDeg={1.5}
          />
          <PopWordSticker
            text="アイなんて歪んでていいさ"
            enterFrame={absFrame - secToFrame(147.62)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={48}
            rotateDeg={-1.5}
          />
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 44,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${interpolate(popSpring(embraceSf, 0, { damping: 9, stiffness: 320 }), [0, 1], [0.55, 1]).toFixed(3)})`,
          }}
        >
          <ChromaticText text="君が好きだよ!!" fontSize={114} splitPx={11} color={POP_RED} />
        </div>
      )}

      {flashSprint > 0 && (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(255, 255, 255, ${flashSprint.toFixed(3)})`, pointerEvents: 'none' }}
        />
      )}
    </AbsoluteFill>
  );
};

/* 151.05s - 153.70s (jp-054): 「カド」や「ジュウド」で なお愛しい */
const Scene5KadoJuudoOverload: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const gaugeFill = interpolate(timeSec, [151.05, 152.78], [0.55, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jitterX = Math.sin(sf * 1.4) * 5 * gaugeFill;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} />
      <PopSparkBurst sf={sf} count={14} />

      {/* Top LOVE ∞%!! Overload Meter */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: '50%',
          transform: `translateX(-50%) translateX(${jitterX.toFixed(1)}px)`,
          width: 1080,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 18,
          padding: '12px 22px',
          boxShadow: `10px 10px 0 ${POP_INK}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: POP_DISPLAY,
            fontSize: 28,
            color: POP_INK,
            marginBottom: 8,
            letterSpacing: 2,
          }}
        >
          <span>LIMIT 156% // カド → ジュウド</span>
          <span style={{ color: POP_RED }}>LOVE ∞%!!</span>
        </div>
        <div
          style={{
            height: 24,
            backgroundColor: '#EAE4D7',
            border: `4px solid ${POP_INK}`,
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${(gaugeFill * 100).toFixed(1)}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${POP_BLUE}, ${POP_ORANGE}, ${POP_RED})`,
            }}
          />
        </div>
      </div>

      {/* Center Embrace Visual (enlarged for final chorus power) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 108,
          transform: `translateX(-50%) scale(${(1.02 + 0.05 * beatImpulse).toFixed(3)})`,
          transformOrigin: '50% 90%',
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c5-confession-embrace-b.png"
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={0.4}
          width={1040}
          height={730}
          shadowColor={POP_GOLD}
          anchorBottom
        />
      </div>

      {/* M2 Crab Act 3: 200px bottom-center above ZhSubtitleBar holding "私も!!" */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 112,
          transform: 'translateX(-50%)',
          zIndex: 16,
        }}
      >
        <MiniCrabMascot
          size={200}
          frame={absFrame}
          pose="sign"
          signText="私も!!"
          holdingHeart
          enterFrame={absFrame - secToFrame(151.45)}
        />
      </div>

      <div style={{ position: 'absolute', left: 90, top: 210 }}>
        <PopWordSticker
          text="「カド」"
          enterFrame={absFrame - secToFrame(151.05)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={62}
          rotateDeg={-6}
        />
      </div>
      <div style={{ position: 'absolute', right: 90, top: 215 }}>
        <PopWordSticker
          text="「ジュウド」"
          enterFrame={absFrame - secToFrame(151.63)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={62}
          rotateDeg={6}
        />
      </div>
      {timeSec >= 152.78 && (
        <div style={{ position: 'absolute', left: 110, bottom: 165 }}>
          <PopWordSticker
            text="なお愛しい!!"
            enterFrame={absFrame - secToFrame(152.78)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={64}
            rotateDeg={-3}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 153.70s - 160.34s (jp-055..056): 不安定 + アイ 脳 ユー + 恋愛 脳!! */
const Scene6UnstableEncore: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isAiNouYou = timeSec >= 155.88 && timeSec < 156.98;
  const isRenaiNou = timeSec >= 159.3;

  if (isAiNouYou) {
    const word = timeSec >= 156.48 ? 'ユー' : timeSec >= 156.24 ? '脳' : 'アイ';
    const col = timeSec >= 156.48 ? POP_GOLD : timeSec >= 156.24 ? POP_RED : POP_CYAN;
    return (
      <AbsoluteFill style={{ backgroundColor: POP_INK }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: `16px solid ${col}`,
            transform: `translate(-50%, -50%) scale(${(1 + 0.14 * beatImpulse).toFixed(3)})`,
            opacity: 0.72,
          }}
        />
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: 'translateY(-52px)' }}>
            <ChromaticText text={word} fontSize={240} splitPx={14} color={col} />
          </div>
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 112,
            transform: 'translateX(-50%)',
            zIndex: 16,
          }}
        >
          <PunTranslateCard variant="loop" timeSec={timeSec} absFrame={absFrame} />
        </div>
      </AbsoluteFill>
    );
  }

  if (isRenaiNou) {
    const word = timeSec >= 159.8 ? '脳!!' : '恋愛';
    const col = timeSec >= 159.8 ? POP_GOLD : POP_RED;
    return (
      <AbsoluteFill style={{ backgroundColor: POP_INK }}>
        <SoftRayBackdrop
          rotationDeg={(absFrame * 1.3) % 360}
          colors={['rgba(255, 42, 85, 0.25)', 'rgba(255, 183, 3, 0.22)']}
        />
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChromaticText text={word} fontSize={230} splitPx={14} color={col} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const isSecondHalf = timeSec >= 156.98;
  const floatY = Math.sin(sf * 0.09) * 14;
  const floatRot = Math.sin(sf * 0.06) * 3;
  const pushIn = interpolate(timeSec, [153.7, 159.3], [1, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isSecondHalf ? '#EAF4FF' : POP_CREAM,
        backgroundImage:
          'repeating-linear-gradient(135deg, rgba(31,111,235,0.06) 0 36px, rgba(255,106,43,0.06) 36px 72px)',
        transform: `scale(${pushIn.toFixed(4)})`,
      }}
    >
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} />

      {/* Romantic Floating Pages, Bubbles, Sparkles & Warm Bokeh (replaces repetitive emblems) */}
      <FloatingRomanceParticles sf={sf} count={isSecondHalf ? 28 : 18} />

      {/* Top Headline Above Floating Character */}
      <div
        style={{
          position: 'absolute',
          top: 50,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 8,
        }}
      >
        <PopWordSticker
          text={isSecondHalf ? 'ずっと不安定でいたい' : '君に不安定していたい'}
          enterFrame={absFrame - secToFrame(isSecondHalf ? 156.98 : 153.7)}
          bg={isSecondHalf ? POP_ORANGE : POP_BLUE}
          fg="#FFFFFF"
          fontSize={62}
          rotateDeg={isSecondHalf ? 2 : -2}
        />
      </div>

      {/* Center Zero-Gravity Floating Sprite (enlarged + smooth float motionMode) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 112,
          transform: `translateX(-50%) translateY(${floatY.toFixed(1)}px) rotate(${floatRot.toFixed(2)}deg)`,
        }}
      >
        <PopCharacterCard
          assetPath={
            isSecondHalf
              ? 'assets/pop/pop-s2-unstable-float-b.png'
              : 'assets/pop/pop-s2-unstable-float.png'
          }
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={0}
          motionMode="float"
          breathPhase={0.9}
          width={780}
          height={740}
          shadowColor={isSecondHalf ? POP_ORANGE : POP_BLUE}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 160.34s - 166.20s (jp-057..060): 终幕 Call & Response Round 1 */
const Scene7CallResponseRound: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  round: 1;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  if (timeSec >= 165.09) {
    // M1 Corrected Typewriter Backspace Drama (66 frames in 165.09s - 166.20s)
    const f = Math.max(0, absFrame - secToFrame(165.09));
    const isDeleteO = f >= 9 && f < 15;
    const isDeleteN = f >= 15 && f < 21;
    const isBoom = f >= 21;
    const boomF = Math.max(0, f - 21);

    const typedPrefix = f < 9 ? '恋愛NO' : isDeleteO ? '恋愛N' : '恋愛';
    const cursorOn = Math.floor(f / 3) % 2 === 0;
    const delShakeX = isDeleteO ? -4 : isDeleteN ? 4 : 0;
    const boomShakeX =
      isBoom && boomF < 8 ? Math.sin(boomF * 2.6) * (1 - boomF / 8) * 14 : 0;
    const boomShakeY =
      isBoom && boomF < 8 ? Math.cos(boomF * 2.2) * (1 - boomF / 8) * 8 : 0;
    const nouScale = isBoom
      ? interpolate(
          popSpring(boomF, 0, { damping: 9, stiffness: 360, mass: 0.5 }),
          [0, 1],
          [1.65, 1]
        )
      : 1;
    const noteScale =
      boomF >= 3
        ? popSpring(boomF - 3, 0, { damping: 11, stiffness: 280 })
        : 0;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: isBoom ? '#2A0814' : POP_INK,
          transform: `translate(${(delShakeX + boomShakeX).toFixed(1)}px, ${boomShakeY.toFixed(1)}px)`,
        }}
      >
        <SoftRayBackdrop
          rotationDeg={(absFrame * (isBoom ? 1.5 : 0.7)) % 360}
          colors={
            isBoom
              ? ['rgba(255, 42, 85, 0.3)', 'rgba(255, 183, 3, 0.22)']
              : ['rgba(76, 201, 240, 0.16)', 'rgba(255, 42, 85, 0.16)']
          }
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <LiveSvgHeart
            progress={interpolate(f, [0, 22], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
            size={500}
            color={isBoom ? POP_RED : POP_BLUE}
          />
        </div>

        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
            paddingBottom: 60,
          }}
        >
          {/* Typewriter Input Box */}
          <div
            style={{
              backgroundColor: isBoom ? POP_RED : '#FFFFFF',
              border: `8px solid ${isBoom ? POP_GOLD : POP_RED}`,
              borderRadius: 28,
              padding: '24px 56px',
              boxShadow: `14px 14px 0 ${POP_INK}`,
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              minWidth: 680,
            }}
          >
            <span
              style={{
                fontFamily: POP_SERIF,
                fontSize: 168,
                fontWeight: 900,
                lineHeight: 1.0,
                color: isBoom ? '#FFFFFF' : POP_INK,
                letterSpacing: 6,
                WebkitTextStroke: isBoom ? `8px ${POP_INK}` : undefined,
                paintOrder: isBoom ? 'stroke fill' : undefined,
              }}
            >
              {typedPrefix}
            </span>
            {isBoom ? (
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: POP_SERIF,
                  fontSize: 184,
                  fontWeight: 900,
                  lineHeight: 1.0,
                  color: POP_GOLD,
                  WebkitTextStroke: `12px ${POP_INK}`,
                  paintOrder: 'stroke fill',
                  transform: `scale(${nouScale.toFixed(3)}) rotate(-3deg)`,
                  marginLeft: 6,
                }}
              >
                脳!!
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-block',
                  width: 14,
                  height: 148,
                  marginLeft: 12,
                  backgroundColor: POP_RED,
                  opacity: cursorOn ? 1 : 0.15,
                  verticalAlign: 'middle',
                }}
              />
            )}
          </div>

          {boomF >= 3 && (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                color: POP_INK,
                border: `5px solid ${POP_INK}`,
                borderRadius: 16,
                padding: '10px 28px',
                boxShadow: `8px 8px 0 ${POP_INK}`,
                fontFamily: POP_SANS,
                fontSize: 38,
                fontWeight: 900,
                transform: `rotate(-2deg) scale(${interpolate(noteScale, [0, 1], [0.6, 1]).toFixed(3)})`,
              }}
            >
              （打错了。也不算了。）
            </div>
          )}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (timeSec >= 162.0 && timeSec < 163.28) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#1E1118' }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <LiveSvgCross
            progress={interpolate(absFrame - secToFrame(162.0), [0, 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
            size={560}
          />
        </div>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChromaticText text="恋愛NO！" fontSize={210} splitPx={14} color="#FFFFFF" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const isSecondPart = timeSec >= 163.28;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: isSecondPart ? '#FFF0E2' : '#E6F0FF',
        backgroundImage: isSecondPart
          ? 'repeating-linear-gradient(-30deg, #FFF0E2 0 40px, #FFE2C7 40px 80px)'
          : 'repeating-linear-gradient(30deg, #E6F0FF 0 40px, #D2E4FF 40px 80px)',
      }}
    >
      <PopSparkBurst sf={sf} count={12} />
      <div
        style={{
          position: 'absolute',
          left: isSecondPart ? undefined : 90,
          right: isSecondPart ? 90 : undefined,
          bottom: 108,
        }}
      >
        <PopCharacterCard
          assetPath={
            isSecondPart
              ? 'assets/pop/pop-c6-finale-call-response-b.png'
              : 'assets/pop/pop-c6-finale-call-response.png'
          }
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          cropScale={isSecondPart ? 1.08 : 1.06}
          cropOrigin="50% 35%"
          width={1020}
          height={730}
          shadowColor={isSecondPart ? POP_ORANGE : POP_BLUE}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          right: isSecondPart ? undefined : 130,
          left: isSecondPart ? 130 : undefined,
          top: 175,
          display: 'flex',
          flexDirection: 'column',
          alignItems: isSecondPart ? 'flex-start' : 'flex-end',
          gap: 24,
        }}
      >
        {!isSecondPart ? (
          <>
            <PopWordSticker
              text="待って"
              enterFrame={absFrame - secToFrame(160.39)}
              bg="#FFFFFF"
              fg={POP_BLUE}
              fontSize={72}
              rotateDeg={-4}
            />
            <PopWordSticker
              text="これは"
              enterFrame={absFrame - secToFrame(161.05)}
              bg={POP_INK}
              fg={POP_GOLD}
              fontSize={72}
              rotateDeg={3}
            />
            <PopWordSticker
              text="まだ…！"
              enterFrame={absFrame - secToFrame(161.62)}
              bg={POP_RED}
              fg="#FFFFFF"
              fontSize={74}
              rotateDeg={-2}
            />
          </>
        ) : (
          <>
            <PopWordSticker
              text="なんて"
              enterFrame={absFrame - secToFrame(163.28)}
              bg="#FFFFFF"
              fg={POP_ORANGE}
              fontSize={72}
              rotateDeg={3}
            />
            <PopWordSticker
              text="言っても"
              enterFrame={absFrame - secToFrame(163.93)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={72}
              rotateDeg={-3}
            />
            <PopWordSticker
              text="ほら!!"
              enterFrame={absFrame - secToFrame(164.7)}
              bg={POP_RED}
              fg="#FFFFFF"
              fontSize={76}
              rotateDeg={2}
            />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* 166.20s - 172.81s (jp-061..064): 终幕 Call & Response Round 2 + 6连快切回忆冲刺 + 终极拼大爱心定格 */
const MONTAGE_CLIPS = [
  { t: 169.27, bg: '#E6F0FF', shadow: POP_BLUE, asset: 'assets/pop/pop-a2-eye-contact-freeze.png', label: 'ほんとは', bgTag: POP_BLUE },
  { t: 169.62, bg: '#FFF0E6', shadow: POP_ORANGE, asset: 'assets/pop/pop-b4-lie-loop-duo-b.png', label: 'ほんとは', bgTag: POP_ORANGE },
  { t: 169.97, bg: '#FFF8E0', shadow: POP_GOLD, asset: 'assets/pop/pop-c2-ego-cheer-tea.png', label: '重度の…', bgTag: POP_INK },
  { t: 170.32, bg: '#FFF1F4', shadow: POP_RED, asset: 'assets/pop/pop-c4-close-tease-duo.png', label: '重度の…', bgTag: POP_RED },
  { t: 170.68, bg: '#FFF6E8', shadow: POP_ORANGE, asset: 'assets/pop/pop-c5-confession-embrace-b.png', label: '重度の!!', bgTag: POP_ORANGE },
  { t: 171.04, bg: '#EAF4FF', shadow: POP_BLUE, asset: 'assets/pop/pop-c6-finale-call-response.png', label: 'LOVE ∞%!!', bgTag: POP_RED },
] as const;

const Scene8FinalClimaxHeart: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  if (timeSec >= 171.44) {
    const boomSf = absFrame - secToFrame(171.44);
    const boomScale = interpolate(popSpring(boomSf, 0, { damping: 9, stiffness: 320 }), [0, 1], [0.75, 1.09]);
    return (
      <AbsoluteFill style={{ backgroundColor: '#FFF7E6' }}>
        <SoftRayBackdrop rotationDeg={(absFrame * 1.4) % 360} />
        <PopSparkBurst sf={sf} count={28} radiusBase={410} />
        <FloatingRomanceParticles sf={sf} count={20} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 108,
            transform: `translateX(-50%) scale(${boomScale.toFixed(3)})`,
            transformOrigin: '50% 95%',
          }}
        >
          <PopCharacterCard
            assetPath="assets/pop/pop-c6-finale-call-response-b.png"
            availableAssets={availableAssets}
            fallbackKind="duo"
            frame={absFrame}
            beatImpulse={beatImpulse}
            smearFrame={boomSf}
            width={1120}
            height={780}
            shadowColor={POP_RED}
            anchorBottom
          />
        </div>
        <div style={{ position: 'absolute', right: 140, top: 245, zIndex: 16 }}>
          <PopImpactSfxBadge text="ドン!!" enterFrame={boomSf} rotateDeg={9} />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 32,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <StaggeredRenaiNouTitle
            absFrame={absFrame}
            charStartSecs={[171.445, 171.921, 172.398]}
            suffix="!!"
            fontSize={168}
            colors={[POP_BLUE, POP_RED, POP_ORANGE]}
            beatImpulse={beatImpulse}
          />
        </div>
      </AbsoluteFill>
    );
  }

  if (timeSec >= 168.07 && timeSec < 169.27) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#1B1018' }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <LiveSvgCross
            progress={interpolate(absFrame - secToFrame(168.07), [0, 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
            size={560}
          />
        </div>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChromaticText text="恋愛NO！" fontSize={210} splitPx={14} color="#FFFFFF" />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // Rapid 0.35s-per-beat highlight montage sprint before final "恋愛脳!!"
  if (timeSec >= 169.27) {
    let clipIdx = 0;
    for (let i = MONTAGE_CLIPS.length - 1; i >= 0; i--) {
      if (timeSec >= MONTAGE_CLIPS[i].t) {
        clipIdx = i;
        break;
      }
    }
    const clip = MONTAGE_CLIPS[clipIdx];
    const clipSf = Math.max(0, absFrame - secToFrame(clip.t));
    const punch = interpolate(popSpring(clipSf, 0, { damping: 11, stiffness: 360 }), [0, 1], [1.14, 1.02]);
    const flash = clipSf < 2 ? 0.55 : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: clip.bg }}>
        <SoftRayBackdrop rotationDeg={(absFrame * 1.6 + clipIdx * 45) % 360} />
        <PopSparkBurst sf={clipSf} count={16} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 108,
            transform: `translateX(-50%) scale(${punch.toFixed(3)})`,
            transformOrigin: '50% 80%',
          }}
        >
          <PopCharacterCard
            assetPath={clip.asset}
            availableAssets={availableAssets}
            fallbackKind="duo"
            frame={absFrame}
            beatImpulse={beatImpulse}
            cropScale={1.12}
            cropOrigin="50% 34%"
            width={1060}
            height={750}
            rotateDeg={clipIdx % 2 === 0 ? -2.5 : 2.5}
            shadowColor={clip.shadow}
            anchorBottom
          />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          <PopWordSticker
            text={clip.label}
            enterFrame={clipSf}
            bg={clip.bgTag}
            fg="#FFFFFF"
            fontSize={74}
            rotateDeg={clipIdx % 2 === 0 ? -3 : 3}
          />
        </div>
        {flash > 0 && (
          <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash})`, pointerEvents: 'none' }} />
        )}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} />
      <HazardTickerBar
        text="SURFACE DENIAL // ACTING COOL"
        frame={absFrame}
        bg={POP_INK}
        fg={POP_GOLD}
        top="0%"
      />

      <div style={{ position: 'absolute', left: 95, bottom: 108 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-c6-finale-call-response.png"
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          cropScale={1.12}
          cropOrigin="50% 34%"
          width={980}
          height={710}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 200,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 24,
        }}
      >
        <PopWordSticker
          text="だって"
          enterFrame={absFrame - secToFrame(166.33)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={70}
          rotateDeg={-3}
        />
        <PopWordSticker
          text="表面じゃまだ"
          enterFrame={absFrame - secToFrame(166.81)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={68}
          rotateDeg={3}
        />
      </div>
    </AbsoluteFill>
  );
};
