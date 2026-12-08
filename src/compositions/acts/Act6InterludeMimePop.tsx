import type React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import {
  AudioSpectrumBars,
  HazardTickerBar,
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
  PerspectivePopGrid,
  PopCharacterCard,
  PopSunburstWheel,
  PopTransitionOverlay,
  PopWhaleEmblem,
  PopWordSticker,
  RadialSpectrumRing,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

interface Act6Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}

const ACT6_STARTS = [82.1, 86.61, 91.23] as const;

const DeepSeekSignboardOverlay: React.FC<{
  cardWidth: number;
  cardHeight: number;
  beatFlip: number;
  beatImpulse: number;
}> = ({ cardWidth, cardHeight, beatFlip, beatImpulse }) => {
  const s = Math.min(cardWidth / 749, cardHeight / 821);
  const renderedW = 749 * s;
  const renderedH = 821 * s;
  const left = (cardWidth - renderedW) / 2 + 167.2 * s;
  const top = (cardHeight - renderedH) / 2 + 180.0 * s;
  const signMode = ((beatFlip % 4) + 4) % 4;
  const bounce = (1 + 0.08 * beatImpulse).toFixed(3);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: 215 * s,
        height: 112 * s,
        transform: `translate(-50%, -50%) rotate(-15.2deg) scale(${bounce})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {signMode === 0 && (
        <span
          style={{
            fontFamily: POP_DISPLAY,
            fontSize: Math.round(48 * s),
            fontWeight: 900,
            color: POP_BLUE,
            letterSpacing: 4,
            textShadow: `3px 3px 0 ${POP_ORANGE}`,
          }}
        >
          ♪ ♫ ★
        </span>
      )}
      {signMode === 1 && (
        <span
          style={{
            fontFamily: POP_SANS,
            fontSize: Math.round(44 * s),
            fontWeight: 900,
            color: POP_RED,
            letterSpacing: 6,
            textShadow: `2px 2px 0 ${POP_BLUE}`,
          }}
        >
          ♥ ♥ ♥
        </span>
      )}
      {signMode === 2 && (
        <span
          style={{
            fontFamily: POP_DISPLAY,
            fontSize: Math.round(38 * s),
            fontWeight: 900,
            color: POP_INK,
            letterSpacing: 2,
            textShadow: `3px 3px 0 ${POP_ORANGE}`,
          }}
        >
          156 BPM
        </span>
      )}
      {signMode === 3 && (
        <span
          style={{
            fontFamily: POP_DISPLAY,
            fontSize: Math.round(46 * s),
            fontWeight: 900,
            color: POP_GOLD,
            WebkitTextStroke: `2.5px ${POP_INK}`,
            paintOrder: 'stroke fill',
            letterSpacing: 4,
          }}
        >
          ★ ♪ ★
        </span>
      )}
    </div>
  );
};

export const Act6InterludeMimePop: React.FC<Act6Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  frameCurves,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = ACT6_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= ACT6_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(ACT6_STARTS[sceneIdx]));
  const kickScale = 1 + 0.012 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${kickScale.toFixed(4)})` }}>
        {sceneIdx === 0 && (
          <MimeNotesPhase1
            sf={sf}
            absFrame={absFrame}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 1 && (
          <TeaBreakPhase2
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 2 && (
          <EncoreStayPhase3
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            frameCurves={frameCurves}
            availableAssets={availableAssets}
          />
        )}
      </AbsoluteFill>

      {sceneIdx > 0 && (
        <PopTransitionOverlay
          sf={sf}
          kind="wipe"
          color={sceneIdx % 2 === 1 ? POP_BLUE : POP_ORANGE}
        />
      )}
    </AbsoluteFill>
  );
};

/* 82.10s - 86.61s: Phase 1 — Chibi DeepSeek Signboard & Floating Beat Notes */
const MimeNotesPhase1: React.FC<{
  sf: number;
  absFrame: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const enter = popSpring(sf, 0, { damping: 12, stiffness: 220 });
  const activeBeat = ((beatFlip % 4) + 4) % 4;
  const noteCoords = [
    { x: 160, y: 120, glyph: '♪', color: POP_BLUE, phase: 0 },
    { x: 820, y: 150, glyph: '♫', color: POP_ORANGE, phase: 1.4 },
    { x: 260, y: 740, glyph: '♫', color: POP_CYAN, phase: 2.3 },
    { x: 890, y: 690, glyph: '♪', color: POP_GOLD, phase: 3.1 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: `repeating-linear-gradient(-32deg, ${POP_CYAN} 0px, ${POP_CYAN} 18px, transparent 18px, transparent 54px)`,
        }}
      />
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.2} />
      <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={310} />

      {noteCoords.map((n, idx) => {
        const dy = Math.sin(absFrame * 0.14 + n.phase) * 18 - beatImpulse * 14;
        const rot = Math.cos(absFrame * 0.11 + n.phase) * 10;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: n.x,
              top: n.y + dy,
              fontSize: 78,
              fontWeight: 900,
              fontFamily: POP_SANS,
              color: n.color,
              WebkitTextStroke: `8px ${POP_INK}`,
              paintOrder: 'stroke fill',
              transform: `rotate(${rot.toFixed(1)}deg) scale(${(1 + 0.08 * beatImpulse).toFixed(3)})`,
              pointerEvents: 'none',
            }}
          >
            {n.glyph}
          </div>
        );
      })}

      {/* Left Hero: Chibi DeepSeek Signboard & Bubbles */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: '50%',
          transform: `translateY(-50%) scale(${interpolate(enter, [0, 1], [0.6, 1]).toFixed(3)})`,
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-b1-mime-notes.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={740}
          height={790}
          rotateDeg={-3}
          shadowColor={POP_BLUE}
          overlay={
            <DeepSeekSignboardOverlay
              cardWidth={740}
              cardHeight={790}
              beatFlip={beatFlip}
              beatImpulse={beatImpulse}
            />
          }
        />
      </div>

      {/* Right Stage Card: 4-Beat Vinyl/Disc Deck + Spectrum */}
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: 120,
          width: 780,
          backgroundColor: '#FFFFFF',
          border: `7px solid ${POP_INK}`,
          borderRadius: 30,
          padding: '28px 34px 32px',
          boxShadow: `14px 14px 0 ${POP_INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              backgroundColor: POP_INK,
              color: POP_GOLD,
              padding: '8px 20px',
              borderRadius: 12,
              fontFamily: POP_DISPLAY,
              fontSize: 28,
              letterSpacing: 3,
            }}
          >
            INTERLUDE MIME // 156 BPM
          </span>
          <div style={{ display: 'flex', gap: 12 }}>
            {[0, 1, 2, 3].map((idx) => {
              const isOn = activeBeat === idx;
              return (
                <div
                  key={idx}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    backgroundColor: isOn ? (idx % 2 === 0 ? POP_BLUE : POP_ORANGE) : '#E6E1D6',
                    border: `4px solid ${POP_INK}`,
                    transform: `scale(${isOn ? 1.18 : 1})`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            minHeight: 300,
            padding: '6px 0',
          }}
        >
          {availableAssets['assets/pop/pop-emblems-duo.png'] &&
          availableAssets['assets/pop/pop-emblems-duo-b.png'] ? (
            (() => {
              const whaleActive = beatFlip % 2 === 0;
              const tilt = Math.sin(sf * 0.12) * 5;
              const activeScale = (1.06 + 0.06 * beatImpulse).toFixed(3);
              return (
                <>
                  <Img
                    src={staticFile('assets/pop/pop-emblems-duo.png')}
                    style={{
                      width: 280,
                      height: 280,
                      objectFit: 'contain',
                      transform: whaleActive
                        ? `scale(${activeScale}) rotate(${tilt.toFixed(2)}deg)`
                        : `scale(0.92) rotate(${(-tilt * 0.5).toFixed(2)}deg)`,
                      opacity: whaleActive ? 1 : 0.86,
                      filter: whaleActive
                        ? 'drop-shadow(0 8px 0 rgba(20, 22, 34, 0.22))'
                        : 'none',
                    }}
                  />
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      backgroundColor: POP_GOLD,
                      border: `4px solid ${POP_INK}`,
                      boxShadow: `4px 4px 0 ${POP_INK}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: POP_DISPLAY,
                      fontSize: 24,
                      color: POP_INK,
                      flexShrink: 0,
                      transform: `scale(${(1 + 0.08 * beatImpulse).toFixed(3)})`,
                    }}
                  >
                    ×
                  </div>
                  <Img
                    src={staticFile('assets/pop/pop-emblems-duo-b.png')}
                    style={{
                      width: 280,
                      height: 280,
                      objectFit: 'contain',
                      transform: !whaleActive
                        ? `scale(${activeScale}) rotate(${tilt.toFixed(2)}deg)`
                        : `scale(0.92) rotate(${(-tilt * 0.5).toFixed(2)}deg)`,
                      opacity: !whaleActive ? 1 : 0.86,
                      filter: !whaleActive
                        ? 'drop-shadow(0 8px 0 rgba(20, 22, 34, 0.22))'
                        : 'none',
                    }}
                  />
                </>
              );
            })()
          ) : beatFlip % 2 === 0 ? (
            <PopWhaleEmblem size={300} tiltDeg={Math.sin(sf * 0.12) * 8} />
          ) : (
            <PopSunburstWheel size={300} rotationDeg={(absFrame * 2.4) % 360} />
          )}
        </div>

        <AudioSpectrumBars
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          barCount={22}
          height={140}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 86.61s - 91.23s: Phase 2 — Diagonal Split Tea Break & Crab Beat */
const TeaBreakPhase2: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const slide = interpolate(popSpring(sf, 0, { damping: 14, stiffness: 220 }), [0, 1], [480, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 53% 0, 43% 100%, 0 100%)',
          transform: `translateX(${-slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', left: 90, top: 220 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-b1-mime-notes.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={580}
            height={620}
            rotateDeg={-4}
            shadowColor={POP_INK}
            overlay={
              <DeepSeekSignboardOverlay
                cardWidth={580}
                cardHeight={620}
                beatFlip={beatFlip}
                beatImpulse={beatImpulse}
              />
            }
          />
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          backgroundColor: POP_ORANGE,
          clipPath: 'polygon(53% 0, 100% 0, 100% 100%, 43% 100%)',
          transform: `translateX(${slide}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.16,
            backgroundImage: `radial-gradient(${POP_GOLD} 6px, transparent 6px)`,
            backgroundSize: '38px 38px',
          }}
        />
        <div style={{ position: 'absolute', right: 80, top: 150 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-b1-mime-notes-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={760}
            height={790}
            rotateDeg={3}
            shadowColor={POP_INK}
          />
        </div>
      </AbsoluteFill>

      <HazardTickerBar text="TEA TIME BREAK // BEAT MIME //" frame={absFrame} top={34} bg={POP_INK} fg={POP_GOLD} speed={5} />
      <HazardTickerBar text="NO LYRICS // PURE RHYTHM //" frame={absFrame} bottom={34} bg={POP_CREAM} fg={POP_INK} speed={-5} />

      {/* Center Beat Stickers */}
      <div style={{ position: 'absolute', left: '47%', top: 150, transform: 'translateX(-50%)', zIndex: 10 }}>
        <PopWordSticker
          text="♪"
          enterFrame={absFrame - secToFrame(86.61)}
          bg="#FFFFFF"
          fg={POP_BLUE}
          fontSize={74}
          rotateDeg={-8}
        />
      </div>
      {timeSec >= 88.16 && (
        <div style={{ position: 'absolute', left: '53%', top: 280, transform: 'translateX(-50%)', zIndex: 10 }}>
          <PopWordSticker
            text="★"
            enterFrame={absFrame - secToFrame(88.16)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={74}
            rotateDeg={8}
          />
        </div>
      )}
      {timeSec >= 89.7 && (
        <div style={{ position: 'absolute', left: '48%', top: 420, transform: 'translateX(-50%)', zIndex: 10 }}>
          <PopWordSticker
            text="CUPPA!"
            enterFrame={absFrame - secToFrame(89.7)}
            bg={POP_RED}
            fg="#FFFFFF"
            fontSize={58}
            rotateDeg={-4}
          />
        </div>
      )}

      {/* M2 Crab Act 2: Stealing heart -> caught & frozen (0.35s) -> "..." sign -> dash away (strictly zero dialogue words in instrumental) */}
      {timeSec >= 87.1 && (() => {
        const isFreeze = timeSec >= 88.85 && timeSec < 89.2;
        const isSign = timeSec >= 89.2 && timeSec < 89.85;
        const isEscape = timeSec >= 89.85;
        const isCaught = isFreeze || isSign;

        const crabX = isCaught
          ? 885
          : !isEscape
            ? interpolate(timeSec, [87.1, 88.85], [1180, 885], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : interpolate(timeSec, [89.85, 91.23], [885, 1360], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

        const catchFrames = absFrame - secToFrame(88.85);
        const catchShake = isFreeze && catchFrames >= 0 && catchFrames < 4
          ? Math.sin(catchFrames * 2.5) * 8
          : 0;
        const crabY = isCaught ? 620 : 620 + Math.sin(absFrame * 0.28) * 12;

        return (
          <div
            style={{
              position: 'absolute',
              left: Math.round(crabX + catchShake),
              top: Math.round(crabY),
              zIndex: 15,
              pointerEvents: 'none',
            }}
          >
            <MiniCrabMascot
              size={150}
              frame={absFrame}
              pose={isCaught ? 'freeze' : 'steal'}
              holdingHeart={timeSec >= 88.6}
              sweat={isCaught}
              alertMark={isFreeze}
              signText={isSign ? '…' : undefined}
              enterFrame={absFrame - secToFrame(87.1)}
              flipX={!isEscape}
            />
          </div>
        );
      })()}

      <div style={{ position: 'absolute', left: 520, right: 520, bottom: 112, zIndex: 8 }}>
        <AudioSpectrumBars
          frameCurves={frameCurves}
          frame={absFrame}
          beatImpulse={beatImpulse}
          barCount={20}
          height={130}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 91.23s - 94.63s: Phase 3 — Duo Beat Celebration -> Quiet "Stay a Bit" Pause */
const EncoreStayPhase3: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, frameCurves, availableAssets }) => {
  const isQuietStay = timeSec >= 93.8;

  if (isQuietStay) {
    const fStay = Math.max(0, absFrame - secToFrame(93.8));
    const focusS = popSpring(fStay, 0, { damping: 14, stiffness: 220 });
    const cardScale = interpolate(focusS, [0, 1], [0.88, 1.04]);
    const floatY = Math.sin(fStay * 0.12) * 8;

    return (
      <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
        <PerspectivePopGrid frame={absFrame} beatImpulse={0} accent={POP_ORANGE} opacity={0.14} />

        {/* Left decorative note & heart (pure graphics, zero text) */}
        <div
          style={{
            position: 'absolute',
            left: 260,
            top: '38%',
            transform: `translateY(${(-floatY).toFixed(1)}px) rotate(-10deg)`,
            fontSize: 88,
            fontWeight: 900,
            fontFamily: POP_SANS,
            color: POP_BLUE,
            WebkitTextStroke: `8px ${POP_INK}`,
            paintOrder: 'stroke fill',
            pointerEvents: 'none',
          }}
        >
          ♪
        </div>
        <div
          style={{
            position: 'absolute',
            left: 340,
            top: '56%',
            transform: `translateY(${floatY.toFixed(1)}px) rotate(-8deg)`,
            pointerEvents: 'none',
          }}
        >
          <LiveSvgHeart progress={Math.min(1, fStay / 14)} size={96} color={POP_ORANGE} />
        </div>

        {/* Center Hero: Chibi Claude & Crab — Step 3: stolen heart tucked cleanly on her book corner */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${cardScale.toFixed(3)})`,
          }}
        >
          <PopCharacterCard
            assetPath="assets/pop/pop-b1-mime-notes-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse * 0.15}
            motionMode="tender"
            width={780}
            height={820}
            rotateDeg={0}
            shadowColor={POP_ORANGE}
          />
        </div>

        {/* Right decorative note & heart */}
        <div
          style={{
            position: 'absolute',
            right: 260,
            top: '36%',
            transform: `translateY(${floatY.toFixed(1)}px) rotate(10deg)`,
            fontSize: 88,
            fontWeight: 900,
            fontFamily: POP_SANS,
            color: POP_ORANGE,
            WebkitTextStroke: `8px ${POP_INK}`,
            paintOrder: 'stroke fill',
            pointerEvents: 'none',
          }}
        >
          ♫
        </div>
        <div
          style={{
            position: 'absolute',
            right: 340,
            top: '58%',
            transform: `translateY(${(-floatY).toFixed(1)}px) rotate(8deg)`,
            pointerEvents: 'none',
          }}
        >
          <LiveSvgHeart progress={Math.min(1, fStay / 14)} size={86} color={POP_GOLD} />
        </div>
      </AbsoluteFill>
    );
  }

  const activeBeat = ((beatFlip % 4) + 4) % 4;
  const ringRun = interpolate(timeSec, [91.23, 93.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const vinylSpin = (absFrame * 2.2) % 360;
  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <RadialSpectrumRing frameCurves={frameCurves} frame={absFrame} beatImpulse={beatImpulse} radius={350} />

      {/* Center Vinyl Beat Core + Heartbeat SVG eliminating the empty ring at 1:32.5 */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 320,
          height: 320,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          border: `8px solid ${POP_INK}`,
          boxShadow: `12px 12px 0 ${POP_INK}`,
          transform: `translate(-50%, -50%) scale(${(1 + 0.06 * beatImpulse).toFixed(3)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          zIndex: 4,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 12,
            borderRadius: '50%',
            border: `4px dashed ${POP_BLUE}`,
            transform: `rotate(${vinylSpin.toFixed(1)}deg)`,
          }}
        />
        <svg width="210" height="72" viewBox="0 0 210 72">
          <path
            d="M 8 38 L 56 38 L 72 16 L 88 58 L 106 10 L 124 54 L 140 38 L 202 38"
            fill="none"
            stroke={POP_RED}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div
          style={{
            backgroundColor: POP_INK,
            color: POP_GOLD,
            padding: '4px 16px',
            borderRadius: 999,
            fontFamily: POP_DISPLAY,
            fontSize: 24,
            letterSpacing: 2,
          }}
        >
          156 BPM
        </div>
      </div>

      {/* MiniCrab dashing across toward Claude's side */}
      <div
        style={{
          position: 'absolute',
          left: Math.round(interpolate(ringRun, [0, 1], [680, 1240])),
          top: Math.round(700 + Math.sin(absFrame * 0.28) * 10),
          zIndex: 12,
        }}
      >
        <MiniCrabMascot size={140} frame={absFrame} pose="steal" holdingHeart />
      </div>

      <div style={{ position: 'absolute', left: 90, top: 130 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b1-mime-notes.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={680}
          height={720}
          rotateDeg={sf % 16 < 8 ? -3 : 2}
          shadowColor={POP_BLUE}
          overlay={
            <DeepSeekSignboardOverlay
              cardWidth={680}
              cardHeight={720}
              beatFlip={beatFlip}
              beatImpulse={beatImpulse}
            />
          }
        />
      </div>

      <div style={{ position: 'absolute', right: 90, top: 130 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b1-mime-notes-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={680}
          height={720}
          rotateDeg={sf % 16 < 8 ? 3 : -2}
          shadowColor={POP_ORANGE}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 90,
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 16,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 999,
          padding: '14px 28px',
          boxShadow: `10px 10px 0 ${POP_INK}`,
        }}
      >
        {[0, 1, 2, 3].map((idx) => {
          const isOn = activeBeat === idx;
          return (
            <div
              key={idx}
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: isOn ? (idx % 2 === 0 ? POP_BLUE : POP_ORANGE) : '#E8E3D9',
                border: `4px solid ${POP_INK}`,
                transform: `scale(${isOn ? 1.2 : 1})`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
