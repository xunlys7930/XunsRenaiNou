import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  ChromaticText,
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
  PopTransitionOverlay,
  PopWordSticker,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { MV_HEIGHT, clamp01, secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

interface Act7Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  beatFlip: number;
  frameCurves: FrameCurves | null;
  availableAssets: Record<string, boolean>;
}

const ACT7_STARTS = [94.63, 100.67, 106.42, 110.9, 114.86] as const;

export const Act7VerseA2FastPop: React.FC<Act7Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  kickImpulse,
  beatFlip,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = ACT7_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= ACT7_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(ACT7_STARTS[sceneIdx]));
  const kickScale = 1 + 0.01 * kickImpulse;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${kickScale.toFixed(4)})` }}>
        {sceneIdx === 0 && (
          <Scene1DoubleGame
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 1 && (
          <Scene2AnswerSheet100
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            kickImpulse={kickImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 2 && (
          <Scene3MineClaim
            sf={sf}
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 3 && (
          <Scene4LieLoop
            absFrame={absFrame}
            timeSec={timeSec}
            beatImpulse={beatImpulse}
            beatFlip={beatFlip}
            availableAssets={availableAssets}
          />
        )}
        {sceneIdx === 4 && (
          <Scene5TangleMelt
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
          kind={sceneIdx === 3 ? 'flash' : 'wipe'}
          color={sceneIdx % 2 === 1 ? POP_ORANGE : POP_BLUE}
        />
      )}
    </AbsoluteFill>
  );
};

/* SCENE 1: 94.63s - 100.67s | jp-030 & jp-031 倍々ゲーム × 堆积心情 */
const Scene1DoubleGame: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isStackPhase = timeSec >= 97.56;
  const claudeSlide = isStackPhase
    ? interpolate(popSpring(absFrame - secToFrame(97.56), 0, { damping: 12, stiffness: 260 }), [0, 1], [460, 0])
    : 460;

  let multLabel = '×1';
  if (timeSec >= 99.58) multLabel = '×32';
  else if (timeSec >= 98.77) multLabel = '×16';
  else if (timeSec >= 97.97) multLabel = '×8';
  else if (timeSec >= 97.23) multLabel = '×4';
  else if (timeSec >= 96.8) multLabel = '×2';

  const stackRatio = clamp01((timeSec - 94.63) / (100.67 - 94.63));
  const stackBars = Math.max(1, Math.round(stackRatio * 10));
  const isOverload = stackBars >= 9;
  const hudJitterX = isOverload ? Math.sin(sf * 2.1) * 4 : 0;
  const soloPush = !isStackPhase
    ? interpolate(timeSec, [94.63, 97.56], [1, 1.07], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, transform: `scale(${soloPush.toFixed(4)})` }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.24} />

      {/* Left: DeepSeek Smug Answer Sheet */}
      <div style={{ position: 'absolute', left: 36, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b2-100pt-smug.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={0}
          width={640}
          height={680}
          rotateDeg={-3}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Right: Claude Protest slides in at 97.56s */}
      {isStackPhase && (
        <div
          style={{
            position: 'absolute',
            right: 36,
            bottom: -28,
            transform: `translateX(${claudeSlide.toFixed(1)}px)`,
          }}
        >
          <PopCharacterCard
            assetPath="assets/pop/pop-b2-100pt-smug-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            breathPhase={1.7}
            width={640}
            height={680}
            rotateDeg={3}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>
      )}

      {/* Top HUD: Multiplier Badge & Emotion Stack Meter */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 46,
          transform: `translateX(-50%) translateX(${hudJitterX.toFixed(1)}px)`,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          zIndex: 10,
        }}
      >
        <div
          style={{
            backgroundColor: POP_RED,
            color: '#FFFFFF',
            border: `5px solid ${POP_INK}`,
            borderRadius: 18,
            padding: '10px 26px',
            fontFamily: POP_DISPLAY,
            fontSize: 44,
            letterSpacing: 2,
            boxShadow: `8px 8px 0 ${POP_INK}`,
            transform: `scale(${(1 + 0.06 * beatImpulse).toFixed(3)})`,
          }}
        >
          {multLabel}
        </div>
        <div
          style={{
            position: 'relative',
            backgroundColor: isOverload ? POP_RED : '#FFFFFF',
            border: `5px solid ${POP_INK}`,
            borderRadius: 18,
            padding: '10px 18px',
            boxShadow: `8px 8px 0 ${isOverload ? POP_GOLD : POP_BLUE}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              fontFamily: POP_DISPLAY,
              fontSize: 22,
              color: isOverload ? POP_GOLD : POP_INK,
              letterSpacing: 2,
              whiteSpace: 'nowrap',
            }}
          >
            {isOverload ? 'SYSTEM: 心率失控!!' : 'EMOTION STACK'}
          </span>
          <div style={{ display: 'flex', gap: 5 }}>
            {Array.from({ length: 10 }, (_, idx) => (
              <div
                key={idx}
                style={{
                  width: 18,
                  height: 24,
                  borderRadius: 4,
                  border: `2px solid ${POP_INK}`,
                  backgroundColor:
                    idx < stackBars ? (idx < 5 ? POP_BLUE : idx < 8 ? POP_ORANGE : POP_GOLD) : '#ECE7DC',
                }}
              />
            ))}
          </div>
          {isOverload && (
            <>
              <div style={{ position: 'absolute', left: -24, top: -24, transform: 'rotate(-14deg)' }}>
                <LiveSvgHeart progress={1} size={38} color={POP_RED} />
              </div>
              <div style={{ position: 'absolute', right: -22, bottom: -22, transform: 'rotate(16deg)' }}>
                <LiveSvgHeart progress={1} size={36} color={POP_GOLD} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* M4 Comedy UI Capsule: stuck at 99.9% until 99.2s overflow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 120,
          transform: 'translateX(-50%)',
          backgroundColor: timeSec >= 99.2 ? POP_RED : '#FFFFFF',
          color: timeSec >= 99.2 ? '#FFFFFF' : POP_INK,
          border: `4px solid ${POP_INK}`,
          borderRadius: 999,
          padding: '5px 20px',
          boxShadow: `6px 6px 0 ${POP_INK}`,
          fontFamily: POP_SANS,
          fontSize: 20,
          fontWeight: 900,
          letterSpacing: 1,
          whiteSpace: 'nowrap',
          zIndex: 10,
        }}
      >
        {timeSec >= 99.2
          ? '156% OVERFLOW!! // もう手遅れ'
          : 'LOADING 99.9% (あと少しで好きになる)'}
      </div>

      {/* Phrase 1 Stickers (94.63s - 97.56s) */}
      {!isStackPhase && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 210,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 26,
            zIndex: 10,
          }}
        >
          <PopWordSticker
            text="ハートを"
            enterFrame={absFrame - secToFrame(94.7)}
            bg="#FFFFFF"
            fg={POP_INK}
            fontSize={72}
            rotateDeg={-3}
            fromX={140}
          />
          <PopWordSticker
            text="曖昧にしても"
            enterFrame={absFrame - secToFrame(95.26)}
            bg={POP_BLUE}
            fg="#FFFFFF"
            fontSize={76}
            rotateDeg={2}
            fromX={160}
          />
          <PopWordSticker
            text="倍々ゲーム"
            enterFrame={absFrame - secToFrame(96.8)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={92}
            rotateDeg={-4}
            fromX={180}
            fontFamily={POP_SERIF}
          />
        </div>
      )}

      {/* Phrase 2 Stickers (97.56s - 100.67s) */}
      {isStackPhase && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 170,
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            zIndex: 10,
          }}
        >
          <PopWordSticker
            text="エビデー"
            enterFrame={absFrame - secToFrame(97.56)}
            bg={POP_CYAN}
            fg={POP_INK}
            fontSize={66}
            rotateDeg={-3}
            fromY={-80}
          />
          <PopWordSticker
            text="積もり積もってく"
            enterFrame={absFrame - secToFrame(97.97)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={68}
            rotateDeg={2}
            fromY={40}
          />
          <PopWordSticker
            text="想像して？"
            enterFrame={absFrame - secToFrame(99.58)}
            bg={POP_INK}
            fg={POP_GOLD}
            fontSize={82}
            rotateDeg={-2}
            fromY={80}
            fontFamily={POP_SERIF}
          />
        </div>
      )}

      {/* Subtle frame counter watermark */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 28,
          fontFamily: POP_DISPLAY,
          fontSize: 20,
          color: 'rgba(20, 23, 36, 0.35)',
          transform: `rotate(${(sf * 0.02).toFixed(2)}deg)`,
          pointerEvents: 'none',
        }}
      >
        A2 // 01
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 2: 100.67s - 106.42s | jp-032..035 答案丸見え 100点！→ 君だけCOOLとはいかせません!! */
const Scene2AnswerSheet100: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  kickImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, kickImpulse, availableAssets }) => {
  const isProtest = timeSec >= 103.38;

  if (!isProtest) {
    const isStamp = timeSec >= 102.59;
    const fStamp = isStamp ? Math.max(0, absFrame - secToFrame(102.59)) : 0;
    const stampS = isStamp ? popSpring(fStamp, 0, { damping: 9, stiffness: 360, mass: 0.55 }) : 0;
    const shakeX = isStamp && fStamp < 14 ? Math.sin(fStamp * 2.4) * (14 - fStamp) * 1.4 : 0;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: POP_CREAM,
          transform: `translateX(${shakeX.toFixed(1)}px)`,
        }}
      >
        {/* Ruled Answer Sheet Grid */}
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(31, 111, 235, 0.14) 2px, transparent 2px), linear-gradient(90deg, rgba(31, 111, 235, 0.14) 2px, transparent 2px)',
            backgroundSize: '48px 48px',
          }}
        />
        <HazardTickerBar text="ANSWER SHEET // LOVE EXAM //" frame={absFrame} top={26} bg={POP_BLUE} fg="#FFFFFF" speed={4.5} />

        <div style={{ position: 'absolute', left: 50, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-b2-100pt-smug.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={780}
            height={820}
            rotateDeg={-2}
            shadowColor={POP_BLUE}
            anchorBottom
          />
        </div>

        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 150,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 24,
            zIndex: 10,
          }}
        >
          <PopWordSticker
            text="なんて言っちゃったら"
            enterFrame={absFrame - secToFrame(100.67)}
            bg="#FFFFFF"
            fg={POP_INK}
            fontSize={60}
            rotateDeg={-2}
            fromX={150}
          />
          <PopWordSticker
            text="答案丸見え"
            enterFrame={absFrame - secToFrame(101.61)}
            bg={POP_BLUE}
            fg="#FFFFFF"
            fontSize={86}
            rotateDeg={3}
            fromX={180}
            fontFamily={POP_SERIF}
          />
        </div>

        {isStamp && (
          <div
            style={{
              position: 'absolute',
              right: 150,
              bottom: 135,
              transform: `rotate(-8deg) scale(${interpolate(stampS, [0, 1], [1.65, 1]).toFixed(3)})`,
              zIndex: 14,
            }}
          >
            <div
              style={{
                width: 340,
                height: 340,
                borderRadius: '50%',
                border: `16px solid ${POP_RED}`,
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                boxShadow: `0 0 0 8px ${POP_INK}, 14px 14px 0 ${POP_INK}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 14,
                  borderRadius: '50%',
                  border: `8px solid ${POP_RED}`,
                }}
              />
              <span
                style={{
                  fontFamily: POP_SERIF,
                  fontSize: 74,
                  fontWeight: 900,
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  color: POP_RED,
                  WebkitTextStroke: `4px ${POP_INK}`,
                  paintOrder: 'stroke fill',
                }}
              >
                100点!!
              </span>
            </div>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  /* 103.38s - 106.42s: Claude Flustered Protest */
  const crossProg = timeSec >= 105.14 ? clamp01((timeSec - 105.14) / 0.35) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage: `repeating-linear-gradient(45deg, ${POP_ORANGE} 0px, ${POP_ORANGE} 16px, transparent 16px, transparent 42px)`,
        }}
      />
      <HazardTickerBar text="PROTEST // NO COOL ALLOWED!! //" frame={absFrame} top={26} bg={POP_ORANGE} fg={POP_INK} speed={6.2} />

      <div style={{ position: 'absolute', right: 48, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b2-100pt-smug-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={780}
          height={820}
          rotateDeg={sf % 10 < 5 ? 2.5 : -1}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 88,
          top: 138,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 20,
          zIndex: 10,
        }}
      >
        <PopWordSticker
          text="そんなの"
          enterFrame={absFrame - secToFrame(103.38)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={62}
          rotateDeg={-3}
          fromX={-140}
        />
        <PopWordSticker
          text="絶対許しません"
          enterFrame={absFrame - secToFrame(103.81)}
          bg={POP_RED}
          fg="#FFFFFF"
          fontSize={72}
          rotateDeg={2}
          fromX={-160}
        />
        {timeSec >= 104.82 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 4 }}>
            <PopWordSticker
              text="君だけ"
              enterFrame={absFrame - secToFrame(104.82)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={66}
              rotateDeg={-2}
            />
            {timeSec >= 105.14 && (
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChromaticText
                  text="COOL"
                  fontSize={96}
                  splitPx={5 + 10 * kickImpulse}
                  color={POP_CYAN}
                  fontFamily={POP_DISPLAY}
                />
                <div style={{ position: 'absolute', pointerEvents: 'none' }}>
                  <LiveSvgCross progress={crossProg} size={170} color={POP_RED} />
                </div>
              </div>
            )}
          </div>
        )}
        {timeSec >= 105.47 && (
          <PopWordSticker
            text="とはいかせません!!"
            enterFrame={absFrame - secToFrame(105.47)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={70}
            rotateDeg={-2}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 3: 106.42s - 110.90s | jp-036..038 照れてない → 即 mine mine よ → 独り占めしたい */
const Scene3MineClaim: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isMinePhase = timeSec >= 107.78;

  if (!isMinePhase) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#FFF0E6' }}>
        <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.2} />
        <div style={{ position: 'absolute', right: 64, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-b3-mine-pout-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={780}
            height={830}
            rotateDeg={sf % 12 < 6 ? 3 : -1.5}
            shadowColor={POP_ORANGE}
            anchorBottom
          />
        </div>
        {/* Scatter MiniCrab removed: crab now follows 4-act main storyline */}
        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 170,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 28,
            zIndex: 10,
          }}
        >
          <PopWordSticker
            text="照れてなんか"
            enterFrame={absFrame - secToFrame(106.42)}
            bg="#FFFFFF"
            fg={POP_INK}
            fontSize={74}
            rotateDeg={-3}
            fromX={-160}
          />
          <PopWordSticker
            text="いない"
            enterFrame={absFrame - secToFrame(107.04)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={86}
            rotateDeg={2}
            fromX={-180}
          />
          <PopWordSticker
            text="いないよ"
            enterFrame={absFrame - secToFrame(107.38)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={92}
            rotateDeg={-4}
            fromX={-200}
          />
        </div>
      </AbsoluteFill>
    );
  }

  /* 107.78s - 110.90s: DeepSeek "MINE!!" Claim + 2人きり Lock */
  const fMine = Math.max(0, absFrame - secToFrame(107.78));
  const pushScale = interpolate(fMine, [0, 180], [1.0, 1.14], { extrapolateRight: 'clamp' });
  const isLocked = timeSec >= 109.7;
  const lockSlide = isLocked
    ? interpolate(popSpring(absFrame - secToFrame(109.7), 0, { damping: 14, stiffness: 280 }), [0, 1], [180, 0])
    : 180;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_BLUE }}>
      <AbsoluteFill
        style={{
          opacity: 0.22,
          backgroundImage: `radial-gradient(${POP_RED} 8px, transparent 8px)`,
          backgroundSize: '42px 42px',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -28,
          transform: `translateX(-50%) scale(${pushScale.toFixed(3)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-b3-mine-pout.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={800}
          height={860}
          rotateDeg={0}
          shadowColor={POP_INK}
          anchorBottom
        />
      </div>

      <div style={{ position: 'absolute', left: '50%', top: 56, transform: 'translateX(-50%)', zIndex: 12 }}>
        <PopWordSticker
          text="気づいたなら即"
          enterFrame={absFrame - secToFrame(107.78)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={64}
          rotateDeg={-2}
          fromY={-80}
        />
      </div>

      {timeSec >= 108.94 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 240,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 12,
          }}
        >
          <div style={{ position: 'absolute', opacity: 0.85 }}>
            <LiveSvgHeart progress={clamp01((timeSec - 108.94) / 0.25)} size={280} color={POP_RED} />
          </div>
          <PopWordSticker
            text="MINE!!"
            enterFrame={absFrame - secToFrame(108.94)}
            bg={POP_RED}
            fg="#FFFFFF"
            fontSize={86}
            rotateDeg={-9}
            fontFamily={POP_DISPLAY}
          />
        </div>
      )}

      {timeSec >= 109.31 && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 240,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 12,
          }}
        >
          <div style={{ position: 'absolute', opacity: 0.85 }}>
            <LiveSvgHeart progress={clamp01((timeSec - 109.31) / 0.25)} size={280} color={POP_ORANGE} />
          </div>
          <PopWordSticker
            text="MINE!!"
            enterFrame={absFrame - secToFrame(109.31)}
            bg="#FFFFFF"
            fg={POP_RED}
            fontSize={86}
            rotateDeg={9}
            fontFamily={POP_DISPLAY}
          />
        </div>
      )}

      {isLocked && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 34,
              backgroundColor: POP_CYAN,
              borderRight: `6px solid ${POP_INK}`,
              transform: `translateX(${-lockSlide}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: 34,
              backgroundColor: POP_ORANGE,
              borderLeft: `6px solid ${POP_INK}`,
              transform: `translateX(${lockSlide}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 175,
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 18,
              zIndex: 14,
            }}
          >
            <PopWordSticker
              text="独り占めしたい"
              enterFrame={absFrame - secToFrame(109.7)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={58}
              rotateDeg={-2}
            />
            {timeSec >= 110.31 && (
              <PopWordSticker
                text="2人きりでいたい"
                enterFrame={absFrame - secToFrame(110.31)}
                bg={POP_INK}
                fg="#FFFFFF"
                fontSize={58}
                rotateDeg={2}
              />
            )}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* SCENE 4: 110.90s - 114.86s | jp-039 & jp-040 嘘の嘘っていうのも嘘で (11-Beat Flip Loop) */
const Scene4LieLoop: React.FC<{
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  let isFlustered = false;
  let frameLayers = 0;
  let bg = POP_INK;
  let accent = POP_BLUE;

  if (timeSec >= 114.57) {
    isFlustered = true;
    frameLayers = 3;
    bg = POP_RED;
    accent = POP_GOLD;
  } else if (timeSec >= 114.03) {
    const step = Math.floor(Math.max(0, absFrame - secToFrame(114.03)) / 9);
    isFlustered = step % 2 === 1;
    frameLayers = 2;
    const palette = [POP_BLUE, POP_ORANGE, POP_RED];
    bg = palette[step % 3];
    accent = isFlustered ? POP_GOLD : '#FFFFFF';
  } else if (timeSec >= 113.87) {
    isFlustered = true;
    frameLayers = 2;
    bg = POP_ORANGE;
    accent = POP_INK;
  } else if (timeSec >= 113.3) {
    isFlustered = false;
    frameLayers = 1;
    bg = POP_BLUE;
    accent = POP_CYAN;
  } else if (timeSec >= 113.15) {
    isFlustered = true;
    frameLayers = 1;
    bg = POP_RED;
    accent = POP_GOLD;
  }

  const duoAsset = isFlustered
    ? 'assets/pop/pop-b4-lie-loop-duo-b.png'
    : 'assets/pop/pop-b4-lie-loop-duo.png';

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={accent} opacity={0.22} />

      {/* Nested Matryoshka Pop Frames */}
      {Array.from({ length: frameLayers }, (_, i) => {
        const inset = 36 + i * 34;
        const rot = (i % 2 === 0 ? -1 : 1) * (1.2 + i * 0.8);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: inset,
              right: inset,
              top: inset,
              bottom: 108 + i * 24,
              border: `7px solid ${i === frameLayers - 1 ? POP_GOLD : '#FFFFFF'}`,
              borderRadius: 24,
              transform: `rotate(${rot.toFixed(1)}deg)`,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Center Aligned Duo Frame (Zero Vertical Shift) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -28,
          transform: `translateX(-50%) scale(${timeSec >= 114.57 ? '1.08' : '1.0'})`,
          transformOrigin: '50% 100%',
        }}
      >
        <PopCharacterCard
          assetPath={duoAsset}
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={920}
          height={790}
          rotateDeg={isFlustered ? (beatFlip % 2 === 0 ? -2 : 2) : 0}
          shadowColor={isFlustered ? POP_INK : POP_CYAN}
          anchorBottom
        />
      </div>

      {/* Top Right Badge */}
      <div
        style={{
          position: 'absolute',
          right: 76,
          top: 52,
          backgroundColor: POP_INK,
          color: POP_GOLD,
          border: `5px solid #FFFFFF`,
          borderRadius: 14,
          padding: '8px 20px',
          fontFamily: POP_DISPLAY,
          fontSize: 28,
          letterSpacing: 3,
          zIndex: 14,
        }}
      >
        {timeSec >= 114.03 ? 'LIE LOOP ×3' : timeSec >= 113.15 ? 'LIE DETECTED!!' : 'POKER FACE'}
      </div>

      {/* 110.90 - 113.15s Word Stickers */}
      {timeSec < 113.15 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 54,
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            justifyContent: 'center',
            width: 1400,
            zIndex: 12,
          }}
        >
          <PopWordSticker text="そんなの" enterFrame={absFrame - secToFrame(110.9)} bg="#FFFFFF" fg={POP_INK} fontSize={54} rotateDeg={-2} />
          <PopWordSticker text="ちっとも" enterFrame={absFrame - secToFrame(111.31)} bg={POP_CYAN} fg={POP_INK} fontSize={54} rotateDeg={2} />
          <PopWordSticker text="思わないよ" enterFrame={absFrame - secToFrame(111.8)} bg={POP_BLUE} fg="#FFFFFF" fontSize={58} rotateDeg={-2} />
          <PopWordSticker text="っていうのは" enterFrame={absFrame - secToFrame(112.38)} bg={POP_GOLD} fg={POP_INK} fontSize={58} rotateDeg={3} />
        </div>
      )}

      {/* 113.15 - 114.86s Lie Impact */}
      {timeSec >= 113.15 && timeSec < 113.87 && (
        <div style={{ position: 'absolute', left: '50%', top: 155, transform: 'translate(-50%, -50%)', zIndex: 15 }}>
          {timeSec < 113.3 && (
            <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', opacity: 0.85 }}>
              <LiveSvgCross progress={1} size={320} color="#FFFFFF" />
            </div>
          )}
          <ChromaticText
            text={timeSec < 113.3 ? '嘘!!' : 'っていうのは…'}
            fontSize={timeSec < 113.3 ? 170 : 94}
            splitPx={12}
            color="#FFFFFF"
            fontFamily={POP_SERIF}
          />
        </div>
      )}

      {timeSec >= 113.87 && timeSec < 114.57 && (
        <div style={{ position: 'absolute', left: '50%', top: 150, transform: 'translate(-50%, -50%)', zIndex: 15 }}>
          <ChromaticText text="嘘の嘘!!" fontSize={148} splitPx={14} color={POP_GOLD} fontFamily={POP_SERIF} />
        </div>
      )}

      {timeSec >= 114.57 && (
        <div style={{ position: 'absolute', left: '50%', top: 160, transform: 'translate(-50%, -50%)', zIndex: 16 }}>
          <ChromaticText text="嘘で!!" fontSize={186} splitPx={16} color="#FFFFFF" fontFamily={POP_SERIF} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* SCENE 5: 114.86s - 121.75s | jp-041..044 混乱缠绕 → 真心顿悟 → 冷暖融化过渡 */
const Scene5TangleMelt: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isMeltPhase = timeSec >= 117.06;

  if (!isMeltPhase) {
    return (
      <AbsoluteFill style={{ backgroundColor: POP_INK }}>
        <AbsoluteFill
          style={{
            opacity: 0.16,
            backgroundImage: `repeating-linear-gradient(${(sf * 2) % 180}deg, ${POP_BLUE} 0px, ${POP_BLUE} 14px, ${POP_ORANGE} 14px, ${POP_ORANGE} 28px, transparent 28px, transparent 60px)`,
          }}
        />
        <div style={{ position: 'absolute', left: '50%', bottom: -28, transform: 'translateX(-50%)' }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-b4-lie-loop-duo-b.png"
            availableAssets={availableAssets}
            fallbackKind="duo"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={880}
            height={750}
            rotateDeg={Math.sin(sf * 0.22) * 3.5}
            shadowColor={POP_RED}
            anchorBottom
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 66,
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            zIndex: 12,
          }}
        >
          <PopWordSticker text="どうしたらいいの" enterFrame={absFrame - secToFrame(114.86)} bg="#FFFFFF" fg={POP_INK} fontSize={62} rotateDeg={-3} />
          <PopWordSticker text="こんがらがって" enterFrame={absFrame - secToFrame(115.73)} bg={POP_BLUE} fg="#FFFFFF" fontSize={68} rotateDeg={3} />
          <PopWordSticker text="解けなくなってる" enterFrame={absFrame - secToFrame(116.42)} bg={POP_ORANGE} fg="#FFFFFF" fontSize={72} rotateDeg={-2} />
        </div>
      </AbsoluteFill>
    );
  }

  /* 117.06s - 121.75s: Warm Dusk Melt Transition into Act 8 Boundary Shatter */
  const melt = clamp01((timeSec - 117.06) / 4.2);
  const dividerOpacity = Math.max(0, 1 - melt * 1.35);
  const shiftIn = interpolate(melt, [0, 1], [0, 130]);
  const whiteFlash = timeSec >= 121.47 ? clamp01((timeSec - 121.47) / 0.28) * 0.72 : 0;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(125deg, #2D3F8F 0%, #9E6BA8 ${(35 + melt * 20).toFixed(1)}%, #F48F6B 100%)`,
      }}
    >
      {/* Fading Blue/Orange Split Overlay */}
      <AbsoluteFill style={{ opacity: Math.max(0, 0.75 - melt * 0.75), pointerEvents: 'none' }}>
        <AbsoluteFill style={{ backgroundColor: POP_BLUE, clipPath: 'polygon(0 0, 52% 0, 48% 100%, 0 100%)' }} />
        <AbsoluteFill style={{ backgroundColor: POP_ORANGE, clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%)' }} />
      </AbsoluteFill>

      {/* Dissolving Center Divider Line */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: -80,
          width: 16,
          height: MV_HEIGHT + 160,
          backgroundColor: POP_INK,
          transform: 'translateX(-50%) rotate(2.2deg)',
          opacity: dividerOpacity,
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'absolute', left: 50 + shiftIn, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b3-mine-pout.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse * 0.6}
          width={680}
          height={740}
          rotateDeg={-2}
          shadowColor={POP_INK}
          anchorBottom
        />
      </div>

      <div style={{ position: 'absolute', right: 50 + shiftIn, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/pop/pop-b3-mine-pout-b.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse * 0.6}
          width={680}
          height={740}
          rotateDeg={2}
          shadowColor={POP_INK}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 90,
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          zIndex: 12,
        }}
      >
        <PopWordSticker
          text="ホントはだって"
          enterFrame={absFrame - secToFrame(117.06)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={62}
          rotateDeg={-2}
        />
        <PopWordSticker
          text="わかってるよ"
          enterFrame={absFrame - secToFrame(117.96)}
          bg={POP_GOLD}
          fg={POP_INK}
          fontSize={72}
          rotateDeg={2}
          fontFamily={POP_SERIF}
        />
        {timeSec >= 118.92 && (
          <ChromaticText
            text="ユーエンミー"
            fontSize={92}
            splitPx={4 + 4 * beatImpulse}
            color="#FFFFFF"
            fontFamily={POP_SERIF}
          />
        )}
        {timeSec >= 120.47 && (
          <PopWordSticker
            text="おぼつかないほど"
            enterFrame={absFrame - secToFrame(120.47)}
            bg={POP_INK}
            fg={POP_CREAM}
            fontSize={66}
            rotateDeg={-1.5}
          />
        )}
      </div>

      {whiteFlash > 0 && (
        <AbsoluteFill style={{ backgroundColor: POP_CREAM, opacity: whiteFlash, pointerEvents: 'none', zIndex: 25 }} />
      )}
    </AbsoluteFill>
  );
};
