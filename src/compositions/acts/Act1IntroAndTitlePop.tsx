import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  AudioSpectrumBars,
  ChromaticText,
  LiveSvgHeart,
  POP_BLUE,
  POP_CREAM,
  POP_CYAN,
  POP_DISPLAY,
  POP_GOLD,
  POP_INK,
  POP_ORANGE,
  POP_SERIF,
  PerspectivePopGrid,
  PopCharacterCard,
  PopTransitionOverlay,
  PopWordSticker,
  RadialSpectrumRing,
  StaggeredRenaiNouTitle,
  pickTwoFrameAsset,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { MV_HEIGHT, MV_WIDTH, clamp01, secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

interface ActProps {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}

const ACT1_STARTS = [0, 3.32, 6.57, 9.08, 13.3] as const;

export const Act1IntroAndTitlePop: React.FC<ActProps> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  frameCurves,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = ACT1_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= ACT1_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(ACT1_STARTS[sceneIdx]));

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      {sceneIdx === 0 && (
        <IntroSwayScene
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
        <IntroSplitHeartScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx === 2 && (
        <IntroLoveLikeMeterScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          kickImpulse={kickImpulse}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx === 3 && (
        <IntroFloatChibiScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          beatFlip={beatFlip}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx === 4 && (
        <Act2TitleCardScene
          sf={sf}
          absFrame={absFrame}
          beatImpulse={beatImpulse}
          frameCurves={frameCurves}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx > 0 && (
        <PopTransitionOverlay
          sf={sf}
          kind={sceneIdx === 4 ? 'flash' : 'wipe'}
          color={sceneIdx % 2 === 1 ? POP_BLUE : POP_ORANGE}
        />
      )}
    </AbsoluteFill>
  );
};

/* 0.00s - 3.32s: jp-001 まわるまわる ふたりのフィーリン */
const IntroSwayScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const enter = popSpring(sf, 0, { damping: 12, stiffness: 240 });
  const swayAsset = pickTwoFrameAsset(
    'assets/demo/demo-01-sway.png',
    'assets/demo/demo-01-sway-b.png',
    availableAssets,
    beatFlip
  );
  const bgScroll = (sf * 5) % 900;
  const heroScale = interpolate(enter, [0, 1], [0.84, 1.04]) + sf * 0.00025;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.28} />
      <div
        style={{
          position: 'absolute',
          left: -120,
          top: 96,
          whiteSpace: 'nowrap',
          fontSize: 138,
          fontWeight: 900,
          fontFamily: POP_DISPLAY,
          color: 'rgba(31, 111, 235, 0.085)',
          transform: `rotate(-5deg) translateX(-${bgScroll}px)`,
          pointerEvents: 'none',
        }}
      >
        RENAINOU // DEEPSEEK × CLAUDE // POP TEGAKI MV // RENAINOU // DEEPSEEK × CLAUDE // POP TEGAKI MV //
      </div>

      {/* Opening Hook Header so Frame 0 reads as an intentional poster */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 30,
          transform: 'translateX(-50%)',
          backgroundColor: POP_INK,
          color: POP_GOLD,
          border: `4px solid ${POP_INK}`,
          borderRadius: 999,
          padding: '6px 26px',
          boxShadow: `6px 6px 0 ${POP_BLUE}`,
          fontFamily: POP_DISPLAY,
          fontSize: 26,
          letterSpacing: 3,
          whiteSpace: 'nowrap',
          zIndex: 8,
        }}
      >
        RENAI NOU // 恋愛脳
      </div>

      <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={355} />

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -14,
          transform: `translateX(-50%) scale(${heroScale.toFixed(3)})`,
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
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      <div style={{ position: 'absolute', left: 90, top: 76 }}>
        <PopWordSticker
          text="まわる"
          enterFrame={absFrame - secToFrame(0.4)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={88}
          rotateDeg={-4}
          fromX={-160}
          fromY={0}
        />
      </div>
      <div style={{ position: 'absolute', right: 96, top: 152 }}>
        <PopWordSticker
          text="まわる"
          enterFrame={absFrame - secToFrame(1.0)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={88}
          rotateDeg={4}
          fromX={160}
          fromY={0}
        />
      </div>
      <div style={{ position: 'absolute', left: 108, top: 295 }}>
        <PopWordSticker
          text="ふたりの"
          enterFrame={absFrame - secToFrame(1.6)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={66}
          vertical
          rotateDeg={-2}
          fromX={0}
          fromY={120}
        />
      </div>
      {timeSec >= 2.35 && (
        <div style={{ position: 'absolute', left: '50%', bottom: 108, transform: 'translateX(-50%)', zIndex: 10 }}>
          <PopWordSticker
            text="フィーリン"
            enterFrame={absFrame - secToFrame(2.35)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={100}
            rotateDeg={-1.5}
            fromY={110}
            fontFamily={POP_SERIF}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 3.32s - 6.57s: jp-002 からまって沼ってるハート 君のせいだよ？ */
const IntroSplitHeartScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const splitS = popSpring(sf, 0, { damping: 14, stiffness: 220 });
  const offset = interpolate(splitS, [0, 1], [600, 0]);
  const parallax = Math.sin(sf * 0.08) * 18;
  const heartProg = timeSec >= 4.95 ? clamp01((timeSec - 4.95) / 0.45) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 56% 0, 44% 100%, 0 100%)',
          transform: `translateX(${-offset}px)`,
        }}
      >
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

      {timeSec >= 4.95 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '48%',
            transform: `translate(-50%, -50%) scale(${(1 + 0.09 * beatImpulse).toFixed(3)})`,
          }}
        >
          <LiveSvgHeart progress={heartProg} size={350} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 64,
              fontWeight: 900,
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
        <PopWordSticker text="からまって" enterFrame={absFrame - secToFrame(3.35)} vertical fontSize={62} />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 62, transform: 'translateX(-50%)' }}>
        <PopWordSticker
          text="沼ってる"
          enterFrame={absFrame - secToFrame(4.2)}
          bg={POP_INK}
          fg={POP_GOLD}
          fontSize={80}
          rotateDeg={-4}
          fromY={-100}
        />
      </div>
      <div style={{ position: 'absolute', left: 260, bottom: 88 }}>
        <PopWordSticker
          text="君のせい"
          enterFrame={absFrame - secToFrame(5.4)}
          bg={POP_CYAN}
          fg={POP_INK}
          fontSize={74}
          rotateDeg={-3}
          fromX={-140}
        />
      </div>
      <div style={{ position: 'absolute', right: 170, bottom: 88 }}>
        <PopWordSticker
          text="だよ？"
          enterFrame={absFrame - secToFrame(6.05)}
          bg={POP_GOLD}
          fg={POP_INK}
          fontSize={92}
          rotateDeg={5}
          fromX={140}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 6.57s - 9.08s: jp-003 「ラブ」や「ライク」じゃ言い足りない */
const IntroLoveLikeMeterScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, kickImpulse, availableAssets }) => {
  const isOver = timeSec >= 8.4;
  const pct = isOver ? 100 : Math.round(30 + clamp01((timeSec - 6.57) / 1.83) * 70);
  const segs = 10;
  const lit = isOver ? segs : Math.max(1, Math.round((pct / 100) * segs));

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 4px, transparent 4px)',
          backgroundSize: '36px 36px',
        }}
      />
      <svg
        width={MV_WIDTH}
        height={MV_HEIGHT}
        viewBox="-960 -540 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: 0.14, transform: `rotate(${(sf * 0.8).toFixed(1)}deg)` }}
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

      <div style={{ position: 'absolute', left: -10, bottom: -32 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-a1-bowl-panic.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={470}
          height={520}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>
      <div style={{ position: 'absolute', right: -10, bottom: -32 }}>
        <PopCharacterCard
          assetPath="assets/demo/demo-03-claude-pop.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={470}
          height={520}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* LOVE / LIKE gauge */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 280,
          width: 620,
          transform: `translateX(-50%) scale(${(isOver ? 1 + 0.04 * beatImpulse : 1).toFixed(3)})`,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 20,
          padding: '12px 18px 16px',
          boxShadow: `10px 10px 0 ${isOver ? POP_ORANGE : POP_BLUE}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: POP_DISPLAY,
            fontWeight: 900,
            fontSize: 24,
            marginBottom: 8,
            color: POP_INK,
          }}
        >
          <span>{isOver ? 'CAPACITY EXCEEDED!!' : 'VOCAB: LOVE / LIKE'}</span>
          <span>{isOver ? 'MAX!!' : `${pct}%`}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, height: 24, backgroundColor: POP_INK, padding: 4, borderRadius: 10 }}>
          {Array.from({ length: segs }, (_, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: 4,
                backgroundColor: idx < lit ? (idx < 5 ? POP_BLUE : POP_ORANGE) : 'rgba(255,255,255,0.14)',
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 96, top: 76 }}>
        <PopWordSticker
          text="「ラブ」や"
          enterFrame={absFrame - secToFrame(6.58)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={82}
          rotateDeg={-5}
          fromX={-240}
        />
      </div>
      <div style={{ position: 'absolute', right: 96, top: 120 }}>
        <PopWordSticker
          text="「ライク」じゃ"
          enterFrame={absFrame - secToFrame(7.25)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={82}
          rotateDeg={4}
          fromX={240}
        />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 410, transform: 'translateX(-50%)' }}>
        <PopWordSticker text="言い" enterFrame={absFrame - secToFrame(7.85)} fontSize={64} />
      </div>
      {timeSec >= 8.4 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '62%',
            transform: `translate(-50%, -50%) scale(${interpolate(
              popSpring(absFrame - secToFrame(8.4), 0, { damping: 10, stiffness: 320 }),
              [0, 1],
              [1.36, 1]
            ).toFixed(3)}) rotate(-3deg)`,
          }}
        >
          <ChromaticText
            text="足りない！"
            fontSize={140}
            splitPx={4 + 12 * kickImpulse}
            fontFamily={POP_SERIF}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 9.08s - 13.30s: jp-004 君にふわふわしている 恋愛脳 */
const IntroFloatChibiScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const floatLeft = Math.sin(sf * 0.1) * 18;
  const floatRight = Math.cos(sf * 0.1) * 18;
  const chibiL = pickTwoFrameAsset(
    'assets/demo/demo-04-chibi-chaos.png',
    'assets/demo/demo-04-chibi-chaos-b.png',
    availableAssets,
    beatFlip
  );
  const chibiR = pickTwoFrameAsset(
    'assets/pop/pop-a4-chibi-123.png',
    'assets/pop/pop-a4-chibi-123-b.png',
    availableAssets,
    beatFlip
  );

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.2} />

      <div style={{ position: 'absolute', left: 50, top: 310 + floatLeft }}>
        <PopCharacterCard
          assetPath={chibiL}
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={640}
          height={540}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
        />
      </div>
      <div style={{ position: 'absolute', right: 50, top: 310 + floatRight }}>
        <PopCharacterCard
          assetPath={chibiR}
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={640}
          height={540}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
        />
      </div>

      <div style={{ position: 'absolute', left: '50%', top: 76, transform: 'translateX(-50%)' }}>
        <PopWordSticker
          text="君に"
          enterFrame={absFrame - secToFrame(9.1)}
          bg={POP_INK}
          fg="#FFFFFF"
          fontSize={76}
          rotateDeg={-3}
          fromY={-80}
        />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 204, transform: 'translateX(-50%)', zIndex: 8 }}>
        <PopWordSticker
          text="ふわふわしている"
          enterFrame={absFrame - secToFrame(9.75)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={76}
          rotateDeg={2}
          fromY={40}
        />
      </div>
      {timeSec >= 12.081 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            transform: 'translate(-50%, -50%) rotate(-4deg)',
            zIndex: 12,
          }}
        >
          <StaggeredRenaiNouTitle
            absFrame={absFrame}
            charStartSecs={[12.081, 12.445, 12.81]}
            fontSize={188}
            colors={[POP_BLUE, POP_CYAN, POP_ORANGE]}
            beatImpulse={beatImpulse}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 13.30s - 18.85s: Act 2 Title Card (Full slam-in reveal, zero slow stagger in instrumental) */
const Act2TitleCardScene: React.FC<{
  sf: number;
  absFrame: number;
  beatImpulse: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, beatImpulse, frameCurves, availableAssets }) => {
  const slideIn = popSpring(sf, 0, { damping: 12, stiffness: 220 });
  const charSlideX = interpolate(slideIn, [0, 1], [320, 0]);
  const badgeSpring = popSpring(sf, 28, { damping: 13, stiffness: 240 });

  // 三拍快砸（sf = 0 / 12 / 24，0.6 秒内全砸完）+ 3 次短促震动
  const slamDelays = [0, 12, 24] as const;
  const slamChars = [
    { ch: '恋', color: POP_BLUE, tilt: -4 },
    { ch: '愛', color: POP_CYAN, tilt: 2 },
    { ch: '脳', color: POP_ORANGE, tilt: -3 },
  ] as const;

  let shakeInit = 0;
  for (const d of slamDelays) {
    const lf = sf - d;
    if (lf >= 0 && lf < 6) {
      shakeInit += Math.sin(lf * 2.7) * (1 - lf / 6) * 8;
    }
  }

  // 中段 sf >= 150 节拍变奏：人物靠拢推进 + 脉冲胶囊徽章
  const midBeatS = sf >= 150 ? popSpring(sf - 150, 0, { damping: 11, stiffness: 260 }) : 0;
  const midPushScale = 1 + midBeatS * 0.06;
  const midInwardX = midBeatS * 24;

  const flashInit = sf < 5 ? interpolate(sf, [0, 5], [0.76, 0], { extrapolateRight: 'clamp' }) : 0;
  const endStretch = sf >= 303 ? interpolate(sf, [303, 333], [1, 1.07], { extrapolateRight: 'clamp' }) : 1;
  const dotShift = (sf * 0.9) % 44;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, transform: `scale(${endStretch.toFixed(4)})` }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${POP_BLUE} 5px, transparent 5px), radial-gradient(${POP_ORANGE} 5px, transparent 5px)`,
          backgroundPosition: `${dotShift.toFixed(1)}px ${dotShift.toFixed(1)}px, ${(22 + dotShift).toFixed(1)}px ${(22 + dotShift).toFixed(1)}px`,
          backgroundSize: '44px 44px',
          opacity: 0.17,
        }}
      />

      <svg
        width={MV_WIDTH}
        height={MV_HEIGHT}
        viewBox="-960 -540 1920 1080"
        style={{
          position: 'absolute',
          left: '50%',
          top: '42%',
          opacity: 0.16,
          transform: `translate(-50%, -50%) rotate(${(sf * 0.45).toFixed(1)}deg)`,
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
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '42%',
          width: 960,
          height: 960,
          transform: 'translate(-50%, -50%)',
          opacity: 0.28,
          pointerEvents: 'none',
        }}
      >
        <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={340} />
      </div>

      {/* Bottom 60fps Audio Spectrum */}
      {sf >= 18 && (
        <div
          style={{
            position: 'absolute',
            left: 480,
            right: 480,
            bottom: 42,
            zIndex: 2,
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [110, 0]).toFixed(1)}px)`,
            opacity: badgeSpring,
          }}
        >
          <AudioSpectrumBars frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} barCount={24} height={170} />
        </div>
      )}

      {/* Symmetrical flanking character cards sliding in from outer edges */}
      <div
        style={{
          position: 'absolute',
          left: 20,
          bottom: -28,
          transform: `translateX(${(-charSlideX + midInwardX).toFixed(1)}px) scale(${midPushScale.toFixed(3)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath="assets/demo/demo-02-deepseek-pop.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={0}
          width={560}
          height={620}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 20,
          bottom: -28,
          transform: `translateX(${(charSlideX - midInwardX).toFixed(1)}px) scale(${midPushScale.toFixed(3)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath="assets/demo/demo-03-claude-pop.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={1.9}
          width={560}
          height={620}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* Hero Title Poster: 三拍快砸 恋 → 愛 → 脳 + 中段节拍脉冲徽章 */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '37%',
          transform: `translate(-50%, -50%) translate(${shakeInit.toFixed(1)}px, ${(shakeInit * 0.5).toFixed(1)}px) rotate(-2.5deg) scale(${(1 + 0.03 * beatImpulse).toFixed(3)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          zIndex: 10,
        }}
      >
        {sf >= 150 && (
          <div
            style={{
              backgroundColor: POP_BLUE,
              color: '#FFFFFF',
              border: `4px solid ${POP_INK}`,
              borderRadius: 999,
              padding: '5px 24px',
              fontSize: 22,
              fontWeight: 900,
              fontFamily: POP_DISPLAY,
              letterSpacing: 3,
              boxShadow: `5px 5px 0 ${POP_INK}`,
              transform: `scale(${(interpolate(midBeatS, [0, 1], [0.7, 1]) + 0.04 * beatImpulse).toFixed(3)})`,
            }}
          >
            BPM 156 // TRACK 01
          </div>
        )}
        <div
          style={{
            display: 'flex',
            gap: 14,
            fontSize: 204,
            fontWeight: 900,
            fontFamily: POP_SERIF,
            lineHeight: 1.0,
            WebkitTextStroke: `16px ${POP_INK}`,
            paintOrder: 'stroke fill',
            filter: `drop-shadow(16px 16px 0 ${POP_INK})`,
          }}
        >
          {slamChars.map((item, idx) => {
            const delay = slamDelays[idx];
            if (sf < delay) return null;
            const s = popSpring(sf, delay, { damping: 9, stiffness: 340, mass: 0.55 });
            const sc = interpolate(s, [0, 1], [1.68, 1]);
            const ty = interpolate(s, [0, 1], [-48, 0]);
            return (
              <span
                key={item.ch}
                style={{
                  color: item.color,
                  display: 'inline-block',
                  transform: `translateY(${ty.toFixed(1)}px) rotate(${item.tilt}deg) scale(${sc.toFixed(3)})`,
                }}
              >
                {item.ch}
              </span>
            );
          })}
        </div>
        {sf >= 28 && (
          <div
            style={{
              backgroundColor: POP_INK,
              color: POP_GOLD,
              border: `5px solid ${POP_INK}`,
              borderRadius: 999,
              padding: '10px 38px',
              fontSize: 32,
              fontWeight: 900,
              fontFamily: POP_DISPLAY,
              letterSpacing: 4,
              boxShadow: `8px 8px 0 ${POP_ORANGE}`,
              transform: `translateY(${interpolate(badgeSpring, [0, 1], [36, 0]).toFixed(1)}px) scale(${interpolate(badgeSpring, [0, 1], [0.85, 1]).toFixed(3)})`,
              opacity: badgeSpring,
            }}
          >
            DEEPSEEK × CLAUDE // POP TEGAKI MV
          </div>
        )}
      </div>

      {flashInit > 0 && (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(255, 255, 255, ${flashInit.toFixed(3)})`, pointerEvents: 'none', zIndex: 20 }}
        />
      )}
    </AbsoluteFill>
  );
};
