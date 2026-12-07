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
  PopSunburstWheel,
  PopWhaleEmblem,
  PopWordSticker,
  RadialSpectrumRing,
  SceneWipeOverlay,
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

      {sceneIdx > 0 && sf < 7 && (
        <SceneWipeOverlay sf={sf} color={sceneIdx % 2 === 1 ? POP_BLUE : POP_ORANGE} />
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
  const enter = popSpring(sf, 0, { damping: 12, stiffness: 220 });
  const swayAsset = pickTwoFrameAsset(
    'assets/demo/demo-01-sway.png',
    'assets/demo/demo-01-sway-b.png',
    availableAssets,
    beatFlip
  );
  const bgScroll = (sf * 5) % 800;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.26} />
      <div
        style={{
          position: 'absolute',
          left: -180,
          top: 90,
          whiteSpace: 'nowrap',
          fontSize: 210,
          fontWeight: 900,
          fontFamily: POP_DISPLAY,
          color: 'rgba(31, 111, 235, 0.08)',
          transform: `rotate(-7deg) translateX(-${bgScroll}px)`,
          pointerEvents: 'none',
        }}
      >
        RENAINOU // DEEPSEEK × CLAUDE // POP TEGAKI //
      </div>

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
        <div style={{ position: 'absolute', left: '50%', bottom: 84, transform: 'translateX(-50%)', zIndex: 10 }}>
          <PopWordSticker
            text="フィーリン"
            enterFrame={absFrame - secToFrame(2.35)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={102}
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
      {timeSec >= 11.65 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            transform: `translate(-50%, -50%) scale(${interpolate(
              popSpring(absFrame - secToFrame(11.65), 0, { damping: 10, stiffness: 280 }),
              [0, 1],
              [1.35, 1]
            ).toFixed(3)}) rotate(-4deg)`,
            zIndex: 12,
          }}
        >
          <ChromaticText text="恋愛脳" fontSize={180} splitPx={10} fontFamily={POP_SERIF} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 13.30s - 18.85s: Act 2 Title Card (Instrumental, zero lyrics) */
const Act2TitleCardScene: React.FC<{
  sf: number;
  absFrame: number;
  beatImpulse: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, beatImpulse, frameCurves, availableAssets }) => {
  const s = popSpring(sf, 4, { damping: 11, stiffness: 220 });
  const logoScale = interpolate(s, [0, 1], [1.4, 1]) + 0.03 * beatImpulse;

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

      <div style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%, -50%)', opacity: 0.16 }}>
        <PopSunburstWheel size={1100} rotationDeg={sf * 0.7} primary={POP_ORANGE} secondary={POP_GOLD} />
      </div>
      <div style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%, -50%)', opacity: 0.1 }}>
        <PopWhaleEmblem size={640} tiltDeg={-12} />
      </div>

      {/* Bottom 60fps Audio Spectrum */}
      <div style={{ position: 'absolute', left: 480, right: 480, bottom: 42, zIndex: 2 }}>
        <AudioSpectrumBars frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} barCount={24} height={170} />
      </div>

      {/* Symmetrical flanking character cards */}
      <div style={{ position: 'absolute', left: 20, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/demo/demo-02-deepseek-pop.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={560}
          height={620}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>
      <div style={{ position: 'absolute', right: 20, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/demo/demo-03-claude-pop.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={560}
          height={620}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* Hero Title Poster */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '37%',
          transform: `translate(-50%, -50%) rotate(-2.5deg) scale(${logoScale.toFixed(3)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
          zIndex: 10,
        }}
      >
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
          <span style={{ color: POP_BLUE }}>恋</span>
          <span style={{ color: POP_CYAN }}>愛</span>
          <span style={{ color: POP_ORANGE }}>脳</span>
        </div>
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
          }}
        >
          DEEPSEEK × CLAUDE // POP TEGAKI MV
        </div>
      </div>
    </AbsoluteFill>
  );
};
