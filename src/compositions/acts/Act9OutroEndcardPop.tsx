import type React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import {
  AudioSpectrumBars,
  ChromaticText,
  LiveSvgHeart,
  MiniCrabMascot,
  POP_BLUE,
  POP_CREAM,
  POP_DISPLAY,
  POP_GOLD,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SANS,
  POP_SERIF,
  PerspectivePopGrid,
  PopCharacterCard,
  PopSunburstWheel,
  PopWhaleEmblem,
  RadialSpectrumRing,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

interface Act9Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}

const SoftOutroRays: React.FC<{ rotationDeg: number }> = ({ rotationDeg }) => {
  const colors = ['rgba(31, 111, 235, 0.14)', 'rgba(255, 183, 3, 0.18)', 'rgba(255, 106, 43, 0.14)'];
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
        {Array.from({ length: 24 }, (_, idx) => {
          if (idx % 2 === 1) return null;
          const step = 15;
          const a0 = (idx * step * Math.PI) / 180;
          const a1 = ((idx * step + step * 0.65) * Math.PI) / 180;
          return (
            <polygon
              key={idx}
              points={`0,0 ${(Math.cos(a0) * 140).toFixed(2)},${(Math.sin(a0) * 140).toFixed(2)} ${(Math.cos(a1) * 140).toFixed(2)},${(Math.sin(a1) * 140).toFixed(2)}`}
              fill={colors[(idx / 2) % colors.length]}
            />
          );
        })}
      </svg>
    </div>
  );
};

const EmblemDuoRow: React.FC<{
  availableAssets: Record<string, boolean>;
  size: number;
  beatImpulse: number;
  beatFlip: number;
  gap?: number;
}> = ({ availableAssets, size, beatImpulse, beatFlip, gap = 20 }) => {
  const hasEmblems = Boolean(
    availableAssets['assets/pop/pop-emblems-duo.png'] &&
      availableAssets['assets/pop/pop-emblems-duo-b.png']
  );
  const whaleActive = beatFlip % 2 === 0;
  const activeScale = (1.04 + 0.05 * beatImpulse).toFixed(3);

  if (!hasEmblems) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap }}>
        <PopWhaleEmblem size={size} tiltDeg={whaleActive ? -5 : 4} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap }}>
      <Img
        src={staticFile('assets/pop/pop-emblems-duo.png')}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          transform: whaleActive ? `scale(${activeScale}) rotate(-3deg)` : 'scale(0.95) rotate(2deg)',
          filter: 'drop-shadow(0 8px 0 rgba(20, 23, 36, 0.2))',
        }}
      />
      <div
        style={{
          width: Math.max(34, Math.round(size * 0.16)),
          height: Math.max(34, Math.round(size * 0.16)),
          borderRadius: '50%',
          backgroundColor: POP_GOLD,
          border: `4px solid ${POP_INK}`,
          boxShadow: `4px 4px 0 ${POP_INK}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: POP_DISPLAY,
          fontSize: Math.max(18, Math.round(size * 0.09)),
          color: POP_INK,
          flexShrink: 0,
        }}
      >
        ×
      </div>
      <Img
        src={staticFile('assets/pop/pop-emblems-duo-b.png')}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          transform: !whaleActive ? `scale(${activeScale}) rotate(3deg)` : 'scale(0.95) rotate(-2deg)',
          filter: 'drop-shadow(0 8px 0 rgba(20, 23, 36, 0.2))',
        }}
      />
    </div>
  );
};

export const Act9OutroEndcardPop: React.FC<Act9Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  frameCurves,
  availableAssets,
}) => {
  const phase = timeSec >= 184.5 ? 2 : timeSec >= 178.9 ? 1 : 0;
  const kickScale = 1 + 0.01 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${kickScale.toFixed(4)})` }}>
        {phase === 0 && (
          <Phase0CurtainCall
            absFrame={absFrame}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {phase === 1 && (
          <Phase1CreditsPoster
            absFrame={absFrame}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {phase === 2 && (
          <Phase2FinalStamp
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 172.81s - 178.90s: Phase 1 — Chibi Curtain Call Stage */
const Phase0CurtainCall: React.FC<{
  absFrame: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const sf = Math.max(0, absFrame - secToFrame(172.81));
  const enter = popSpring(sf, 0, { damping: 13, stiffness: 220 });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: POP_CREAM,
        backgroundImage: 'repeating-linear-gradient(135deg, #FAF4E8 0 38px, #F2E9D6 38px 76px)',
      }}
    >
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} />

      {/* Top Curtain Call Pill */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: POP_INK,
          color: POP_GOLD,
          border: `5px solid ${POP_INK}`,
          borderRadius: 999,
          padding: '10px 34px',
          boxShadow: `6px 6px 0 ${POP_BLUE}`,
          fontFamily: POP_DISPLAY,
          fontSize: 30,
          letterSpacing: 3,
          whiteSpace: 'nowrap',
        }}
      >
        CURTAIN CALL // RENAI NOU MV
      </div>

      {/* Left Chibi DeepSeek Wave */}
      <div
        style={{
          position: 'absolute',
          left: 85,
          bottom: 195,
          transform: `scale(${interpolate(enter, [0, 1], [0.7, 1]).toFixed(3)})`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c7-outro-wave-chibi.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={620}
          height={640}
          rotateDeg={-3}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Right Chibi Claude Curtsy + Crab Wave */}
      <div
        style={{
          position: 'absolute',
          right: 85,
          bottom: 195,
          transform: `scale(${interpolate(enter, [0, 1], [0.7, 1]).toFixed(3)})`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c7-outro-wave-chibi-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={620}
          height={640}
          rotateDeg={3}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      {/* Center Pop Title Stack + "TO: CLAUDE" Callback Postcard + Mini Emblems */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 138,
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <ChromaticText text="恋愛脳" fontSize={120} splitPx={9} color={POP_RED} />
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: `5px solid ${POP_INK}`,
            borderRadius: 16,
            padding: '8px 26px',
            boxShadow: `8px 8px 0 ${POP_INK}`,
            fontFamily: POP_SANS,
            fontSize: 32,
            fontWeight: 900,
            color: POP_INK,
            letterSpacing: 2,
            whiteSpace: 'nowrap',
          }}
        >
          DeepSeek × Claude
        </div>

        {/* 0:26 TO: [ BLANK ] Callback Postcard -> Now Delivered to Claude! */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            backgroundColor: '#FFF9EC',
            border: `4px solid ${POP_INK}`,
            borderRadius: 14,
            padding: '6px 20px',
            boxShadow: `6px 6px 0 ${POP_ORANGE}`,
            transform: `rotate(-1.5deg) scale(${interpolate(popSpring(sf, 18, { damping: 12, stiffness: 260 }), [0, 1], [0.7, 1]).toFixed(3)})`,
          }}
        >
          <LiveSvgHeart progress={1} size={34} color={POP_BLUE} />
          <span
            style={{
              fontFamily: POP_DISPLAY,
              fontSize: 28,
              color: POP_INK,
              letterSpacing: 2,
              whiteSpace: 'nowrap',
            }}
          >
            TO: CLAUDE
          </span>
          <div style={{ transform: 'scale(0.85)' }}>
            <PopSunburstWheel size={36} rotationDeg={(absFrame * 1.5) % 360} />
          </div>
        </div>

        <div style={{ marginTop: 6 }}>
          <EmblemDuoRow
            availableAssets={availableAssets}
            size={170}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            gap={16}
          />
        </div>
      </div>

      {/* Bottom Spectrum Bar (Instrumental Outro, no subtitle bar active) */}
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <AudioSpectrumBars
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          barCount={30}
          height={120}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 178.90s - 184.50s: Phase 2 — Credits Poster Card + Polaroid Memory Flashbacks */
const POLAROID_MEMORIES = [
  { asset: 'assets/pop/pop-b4-lie-loop-duo-b.png', label: 'BONK!', left: 44, top: 44, rot: -7, delay: 12 },
  { asset: 'assets/pop/pop-c2-ego-cheer-tea.png', label: 'CHEER!', right: 44, top: 44, rot: 6, delay: 32 },
  { asset: 'assets/pop/pop-c4-close-tease-duo.png', label: 'HEARTBEAT', left: 375, bottom: 38, rot: 5, delay: 52 },
  { asset: 'assets/pop/pop-c5-confession-embrace-b.png', label: 'LOVE ∞%', right: 375, bottom: 38, rot: -6, delay: 72 },
] as const;

const Phase1CreditsPoster: React.FC<{
  absFrame: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const sf = Math.max(0, absFrame - secToFrame(178.9));
  const cardEnter = popSpring(sf, 0, { damping: 14, stiffness: 210 });
  const cardY = interpolate(cardEnter, [0, 1], [70, 0]);

  const credits = [
    { k: '原曲', v: '恋愛脳（ナナヲアカリ）' },
    { k: '出演', v: 'DeepSeek（大肥鱼）× Claude（大小姐 & 小螃蟹）' },
    { k: '仓库', v: 'github.com/xunlys7930/XunsRenaiNou' },
    { k: '声明', v: '本片为非营利同人二创演绎，非官方 MV' },
  ] as const;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <SoftOutroRays rotationDeg={(absFrame * 0.35) % 360} />
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} />

      {/* Center Credits Poster Card */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '44%',
          width: 1060,
          transform: `translate(-50%, -50%) translateY(${cardY.toFixed(1)}px)`,
          backgroundColor: '#FFFFFF',
          border: `8px solid ${POP_INK}`,
          borderRadius: 34,
          padding: '32px 40px',
          boxShadow: `16px 16px 0 ${POP_INK}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 28,
          zIndex: 6,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
          <div
            style={{
              alignSelf: 'flex-start',
              backgroundColor: POP_INK,
              color: POP_GOLD,
              padding: '8px 22px',
              borderRadius: 12,
              fontFamily: POP_DISPLAY,
              fontSize: 30,
              letterSpacing: 3,
              whiteSpace: 'nowrap',
            }}
          >
            CREDITS // 制作鸣谢
          </div>

          {credits.map((row, idx) => (
            <div key={row.k} style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span
                style={{
                  display: 'inline-block',
                  minWidth: 104,
                  backgroundColor: idx % 2 === 0 ? POP_BLUE : POP_ORANGE,
                  color: '#FFFFFF',
                  border: `3px solid ${POP_INK}`,
                  borderRadius: 8,
                  padding: '4px 12px',
                  fontFamily: POP_SANS,
                  fontSize: 22,
                  fontWeight: 900,
                  textAlign: 'center',
                  letterSpacing: 2,
                }}
              >
                {row.k}
              </span>
              <span
                style={{
                  fontFamily: POP_SANS,
                  fontSize: 25,
                  fontWeight: 800,
                  color: POP_INK,
                  whiteSpace: 'nowrap',
                }}
              >
                {row.v}
              </span>
            </div>
          ))}
        </div>

        {/* Right Spectrum Ring + Emblems */}
        <div
          style={{
            position: 'relative',
            width: 310,
            height: 310,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <RadialSpectrumRing
            frameCurves={frameCurves}
            frame={absFrame}
            beatImpulse={beatImpulse}
            radius={108}
            bars={36}
          />
          <div style={{ position: 'absolute' }}>
            <EmblemDuoRow
              availableAssets={availableAssets}
              size={114}
              beatImpulse={beatImpulse}
              beatFlip={beatFlip}
              gap={10}
            />
          </div>
        </div>
      </div>

      {/* 4 Polaroid Flashback Snapshots */}
      {POLAROID_MEMORIES.map((mem) => {
        if (sf < mem.delay || !availableAssets[mem.asset]) return null;
        const ps = popSpring(sf - mem.delay, 0, { damping: 12, stiffness: 250 });
        return (
          <div
            key={mem.label}
            style={{
              position: 'absolute',
              left: 'left' in mem ? mem.left : undefined,
              right: 'right' in mem ? mem.right : undefined,
              top: 'top' in mem ? mem.top : undefined,
              bottom: 'bottom' in mem ? mem.bottom : undefined,
              width: 224,
              backgroundColor: '#FFFFFF',
              border: `5px solid ${POP_INK}`,
              borderRadius: 12,
              padding: '10px 10px 8px',
              boxShadow: `8px 8px 0 ${POP_INK}`,
              transform: `rotate(${mem.rot}deg) scale(${interpolate(ps, [0, 1], [0.5, 1]).toFixed(3)})`,
              opacity: ps,
              zIndex: 8,
            }}
          >
            <div
              style={{
                width: '100%',
                height: 132,
                backgroundColor: '#FFF5E8',
                border: `3px solid ${POP_INK}`,
                borderRadius: 6,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={staticFile(mem.asset)}
                style={{ width: '92%', height: '92%', objectFit: 'contain' }}
              />
            </div>
            <div
              style={{
                marginTop: 6,
                textAlign: 'center',
                fontFamily: POP_DISPLAY,
                fontSize: 20,
                color: POP_INK,
                letterSpacing: 1.5,
              }}
            >
              {mem.label}
            </div>
          </div>
        );
      })}

      {/* Bottom Corner Chibis */}
      <div style={{ position: 'absolute', left: 32, bottom: 24 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-c7-outro-wave-chibi.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={0}
          width={300}
          height={310}
          rotateDeg={-4}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>
      <div style={{ position: 'absolute', right: 32, bottom: 24 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-c7-outro-wave-chibi-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={1.8}
          width={300}
          height={310}
          rotateDeg={4}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>
    </AbsoluteFill>
  );
};

/* 184.50s - 188.00s: Phase 3 — Final Emblem Stamp & Gentle Warm Fade */
const Phase2FinalStamp: React.FC<{
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const sf = Math.max(0, absFrame - secToFrame(184.5));
  const enter = popSpring(sf, 0, { damping: 12, stiffness: 250 });
  const finSf = absFrame - secToFrame(184.8);
  const finScale =
    finSf >= 0
      ? interpolate(popSpring(finSf, 0, { damping: 10, stiffness: 360 }), [0, 1], [1.9, 1])
      : 0;
  const fadeOut = interpolate(timeSec, [186.95, 188.0], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <SoftOutroRays rotationDeg={(absFrame * 0.25) % 360} />

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '44%',
          transform: `translate(-50%, -50%) scale(${interpolate(enter, [0, 1], [0.85, 1]).toFixed(3)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <EmblemDuoRow
          availableAssets={availableAssets}
          size={300}
          beatImpulse={beatImpulse}
          beatFlip={beatFlip}
          gap={28}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: `6px solid ${POP_INK}`,
              borderRadius: 20,
              padding: '14px 36px',
              boxShadow: `10px 10px 0 ${POP_INK}`,
              fontFamily: POP_SERIF,
              fontSize: 44,
              fontWeight: 900,
              color: POP_INK,
              letterSpacing: 3,
              whiteSpace: 'nowrap',
            }}
          >
            恋愛脳 — THANK YOU FOR WATCHING!
          </div>

          {finSf >= 0 && (
            <div
              style={{
                backgroundColor: POP_RED,
                color: POP_GOLD,
                border: `6px solid ${POP_INK}`,
                borderRadius: 18,
                padding: '12px 28px',
                boxShadow: `8px 8px 0 ${POP_INK}`,
                fontFamily: POP_DISPLAY,
                fontSize: 48,
                letterSpacing: 3,
                whiteSpace: 'nowrap',
                transform: `rotate(-6deg) scale(${finScale.toFixed(3)})`,
              }}
            >
              FIN.
            </div>
          )}
        </div>

        {/* Post-FIN Diagnosis Sticky Note Easter Egg */}
        {timeSec >= 185.15 && (
          <div
            style={{
              backgroundColor: '#FFF3C4',
              color: POP_INK,
              border: `4px solid ${POP_INK}`,
              borderRadius: 14,
              padding: '8px 24px',
              boxShadow: `6px 6px 0 ${POP_INK}`,
              fontFamily: POP_SANS,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.5,
              transform: `rotate(2deg) scale(${interpolate(
                popSpring(absFrame - secToFrame(185.15), 0, { damping: 11, stiffness: 280 }),
                [0, 1],
                [0.6, 1]
              ).toFixed(3)})`,
            }}
          >
            诊断结果：彻底没救了 ♥
          </div>
        )}
      </div>

      {/* Bottom-Right MiniCrab Replay Prompt */}
      {timeSec >= 185.15 && (
        <div style={{ position: 'absolute', right: 110, bottom: 68, zIndex: 10 }}>
          <MiniCrabMascot size={126} frame={absFrame} pose="sign" signText="もう一回？" />
        </div>
      )}

      {fadeOut > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(250, 244, 232, ${fadeOut.toFixed(3)})`,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
