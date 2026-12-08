import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  HazardTickerBar,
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
  PopTransitionOverlay,
  PopWordSticker,
  pickTwoFrameAsset,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { MV_HEIGHT, clamp01, secToFrame } from '../../lib/timeline.ts';

interface Act3Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}

const VERSE_A1_STARTS = [18.85, 25.02, 30.85] as const;

export const Act3VerseA1Pop: React.FC<Act3Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  beatFlip,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = VERSE_A1_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= VERSE_A1_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(VERSE_A1_STARTS[sceneIdx]));

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      {sceneIdx === 0 && (
        <DiagnosisBowlScene
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          availableAssets={availableAssets}
        />
      )}
      {sceneIdx === 1 && (
        <BlankAddressScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          beatFlip={beatFlip}
          availableAssets={availableAssets}
        />
      )}
      {sceneIdx === 2 && (
        <EyeContactTrapScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          beatFlip={beatFlip}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx > 0 && (
        <PopTransitionOverlay
          sf={sf}
          kind={sceneIdx === 2 ? 'flash' : 'wipe'}
          color={sceneIdx % 2 === 1 ? POP_BLUE : POP_RED}
        />
      )}
    </AbsoluteFill>
  );
};

/* 18.85s - 25.02s: jp-005 & jp-006 (Bowl peek -> Busted panic!) */
const DiagnosisBowlScene: React.FC<{
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isBusted = timeSec >= 22.02;
  const phaseF = isBusted ? absFrame - secToFrame(22.02) : 0;
  const bowlAsset = isBusted
    ? 'assets/pop/pop-a1-bowl-panic-b.png'
    : 'assets/pop/pop-a1-bowl-panic.png';
  const dotDrift = ((absFrame * 0.8) % 38).toFixed(1);
  const pushIn = isBusted
    ? 1.04 + Math.min(0.05, phaseF * 0.0003)
    : interpolate(timeSec, [18.85, 22.02], [1, 1.06], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardFloat = Math.sin(absFrame * 0.06) * 4;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isBusted ? '#FFF0EB' : POP_CREAM,
        backgroundImage: isBusted
          ? 'repeating-linear-gradient(-28deg, #FFF0EB 0 36px, #FFE1D6 36px 72px)'
          : undefined,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${isBusted ? POP_RED : POP_BLUE} 5px, transparent 5px)`,
          backgroundPosition: `${dotDrift}px ${dotDrift}px`,
          backgroundSize: '38px 38px',
          opacity: 0.16,
        }}
      />

      {/* Left Pop Medical Diagnosis Card */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          top: 96,
          width: 720,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 24,
          padding: '22px 28px',
          boxShadow: `14px 14px 0 ${isBusted ? POP_RED : POP_BLUE}`,
          transform: `translateY(${(-cardFloat * 0.6).toFixed(1)}px) rotate(-1.5deg)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: POP_INK,
            color: isBusted ? POP_GOLD : '#FFFFFF',
            padding: '8px 16px',
            borderRadius: 12,
            fontFamily: POP_DISPLAY,
            fontSize: 26,
            letterSpacing: 2,
          }}
        >
          <span>CLINICAL MEMO // CASE #156</span>
          <span style={{ color: isBusted ? POP_RED : POP_CYAN }}>
            {isBusted ? 'ABNORMAL!!' : 'CRITICAL'}
          </span>
        </div>
        <div style={{ marginTop: 18, fontSize: 32, fontWeight: 900, color: POP_INK, lineHeight: 1.55 }}>
          <div style={{ color: timeSec >= 18.88 && timeSec < 20.45 ? POP_BLUE : POP_INK }}>
            SYMPTOM: ラブが重症（恋心重度依赖）
          </div>
          <div style={{ color: timeSec >= 20.45 && !isBusted ? POP_ORANGE : POP_INK }}>
            PROGNOSIS: 寛解困難（难以好转）
          </div>
          <div style={{ color: isBusted ? POP_RED : POP_ORANGE }}>
            COMPOSURE: {isBusted ? 'PANIC // 装作平常失败！' : 'PEEKING...'}
          </div>
        </div>
        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: `3px dashed rgba(20, 23, 36, 0.2)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: POP_SANS,
              fontSize: 20,
              fontWeight: 900,
              color: isBusted ? POP_RED : POP_INK,
              whiteSpace: 'nowrap',
            }}
          >
            BATTERY 3% ／ 恋愛脳 97%
          </span>
          <div
            style={{
              flex: 1,
              height: 14,
              borderRadius: 999,
              border: `3px solid ${POP_INK}`,
              overflow: 'hidden',
              display: 'flex',
              backgroundColor: '#EAE4D7',
            }}
          >
            <div style={{ width: '8%', backgroundColor: POP_BLUE }} />
            <div style={{ width: '92%', backgroundColor: isBusted ? POP_RED : POP_ORANGE }} />
          </div>
        </div>
      </div>

      {/* Bottom-right Bottom-anchored DeepSeek Rice Bowl Swap (splits to close-up panic at 22.02s) */}
      <div
        style={{
          position: 'absolute',
          right: 70,
          bottom: -28,
          transform: `scale(${pushIn.toFixed(3)})`,
          transformOrigin: '60% 100%',
        }}
      >
        <PopCharacterCard
          assetPath={bowlAsset}
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          motionMode={isBusted ? 'shock' : 'pop'}
          shockFrames={phaseF}
          cropScale={isBusted ? 1.18 : 1}
          cropOrigin="50% 35%"
          width={760}
          height={820}
          rotateDeg={isBusted ? 3 : -2}
          shadowColor={isBusted ? POP_RED : POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Kinetic stickers clear above ZhSubtitleBar */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 430,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 22,
          transform: `translateY(${cardFloat.toFixed(1)}px)`,
        }}
      >
        <PopWordSticker
          text="ラブが重症でつらい"
          enterFrame={absFrame - secToFrame(18.88)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={60}
          rotateDeg={-2}
          fromX={-180}
        />
        <PopWordSticker
          text="寛解も困難だ"
          enterFrame={absFrame - secToFrame(20.45)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={62}
          rotateDeg={2}
          fromX={-160}
        />
      </div>

      {isBusted && (
        <div style={{ position: 'absolute', left: 100, bottom: 116, zIndex: 10 }}>
          <PopWordSticker
            text="(繕って正常ではいられない)"
            enterFrame={phaseF}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={56}
            rotateDeg={-3}
            fromY={90}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 25.02s - 30.85s: jp-007 & jp-008 */
const BlankAddressScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isResponse = timeSec >= 28.22;
  const heartProg = clamp01(sf / 35);
  const panicAsset = pickTwoFrameAsset(
    'assets/pop/pop-a1-bowl-panic.png',
    'assets/pop/pop-a1-bowl-panic-b.png',
    availableAssets,
    beatFlip
  );
  const pushIn = isResponse
    ? 1.03 + Math.sin((absFrame - secToFrame(28.22)) * 0.08) * 0.02
    : interpolate(timeSec, [25.02, 28.22], [1, 1.07], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardDrift = Math.sin(absFrame * 0.055) * 5;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isResponse ? '#FFF6E2' : POP_CREAM,
        backgroundImage: isResponse
          ? 'repeating-linear-gradient(135deg, #FFF6E2 0 40px, #FFEBCA 40px 80px)'
          : undefined,
      }}
    >
      <PerspectivePopGrid
        frame={absFrame}
        beatImpulse={beatImpulse}
        accent={isResponse ? POP_GOLD : POP_BLUE}
        opacity={0.25}
      />

      {/* Left Cobalt Postcard */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 96,
          width: 780,
          backgroundColor: '#FFFFFF',
          border: `6px solid ${POP_INK}`,
          borderRadius: 24,
          padding: '24px 30px',
          boxShadow: `12px 12px 0 ${isResponse ? POP_GOLD : POP_BLUE}`,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          transform: `translateY(${(-cardDrift * 0.6).toFixed(1)}px)`,
        }}
      >
        <LiveSvgHeart progress={heartProg} size={150} color={POP_BLUE} />
        <div>
          <div style={{ fontFamily: POP_DISPLAY, fontSize: 28, color: POP_ORANGE, letterSpacing: 2 }}>
            ADDRESS FIELD // LOT #156
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: POP_INK, marginTop: 6 }}>
            TO: [ BLANK ]
          </div>
          <div
            style={{
              marginTop: 8,
              display: 'inline-block',
              backgroundColor: '#FFE8EE',
              color: POP_RED,
              border: `3px solid ${POP_INK}`,
              borderRadius: 10,
              padding: '3px 12px',
              fontFamily: POP_SANS,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 0.5,
            }}
          >
            ERROR 404: 冷静が見つかりません
          </div>
        </div>
      </div>

      {/* Right character */}
      <div
        style={{
          position: 'absolute',
          right: 80,
          bottom: isResponse ? 114 : -28,
          transform: `scale(${pushIn.toFixed(3)})`,
          transformOrigin: '55% 95%',
        }}
      >
        <PopCharacterCard
          assetPath={isResponse ? 'assets/pop/pop-a4-chibi-123.png' : panicAsset}
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          breathPhase={0.6}
          width={isResponse ? 680 : 720}
          height={isResponse ? 700 : 800}
          rotateDeg={isResponse ? 3 : -2}
          shadowColor={isResponse ? POP_GOLD : POP_BLUE}
          anchorBottom={!isResponse}
        />
      </div>

      {/* Corner MiniCrab removed: moved into 4-act main storyline */}

      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 340,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 22,
          transform: `translateY(${cardDrift.toFixed(1)}px)`,
        }}
      >
        <PopWordSticker
          text="ハートの住所がブランク"
          enterFrame={absFrame - secToFrame(25.04)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={58}
          rotateDeg={-2}
          fromX={-200}
        />
        <PopWordSticker
          text="毎回もうこんなんだ"
          enterFrame={absFrame - secToFrame(26.75)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={62}
          rotateDeg={2}
          fromX={-180}
        />
        {isResponse && (
          <PopWordSticker
            text="(極まった挙動不審すらも純真)"
            enterFrame={absFrame - secToFrame(28.24)}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={56}
            rotateDeg={-2}
            fromY={80}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

/* 30.85s - 37.19s: jp-009 STOP! Eye Contact Trap -> jp-010 Delusion vs Reality */
const EyeContactTrapScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  beatFlip: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, beatFlip, availableAssets }) => {
  const isPattern = timeSec >= 34.27;
  const splitS = popSpring(sf, 0, { damping: 13, stiffness: 260 });
  const slide = interpolate(splitS, [0, 1], [480, 0]);
  const patternPush = isPattern
    ? interpolate(timeSec, [34.27, 37.19], [1, 1.07], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : interpolate(timeSec, [30.85, 34.27], [1, 1.04], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK, transform: `scale(${patternPush.toFixed(4)})` }}>
      {/* Left Cobalt Panel: DeepSeek frozen! (switches to close-up eye-level framing in pattern phase) */}
      <AbsoluteFill
        style={{
          backgroundColor: isPattern ? '#1455C0' : POP_BLUE,
          clipPath: isPattern
            ? 'polygon(0 0, 46% 0, 54% 100%, 0 100%)'
            : 'polygon(0 0, 54% 0, 46% 100%, 0 100%)',
          transform: `translateX(${-slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', left: isPattern ? 35 : 50, bottom: -30 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a2-eye-contact-freeze-b.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            motionMode={isPattern ? 'pop' : 'shock'}
            shockFrames={sf}
            smearFrame={absFrame - secToFrame(32.75)}
            breathPhase={0}
            cropScale={isPattern ? 1.24 : 1}
            cropOrigin="50% 26%"
            width={720}
            height={780}
            rotateDeg={isPattern && beatFlip % 2 === 0 ? -4 : -2}
            shadowColor={POP_INK}
            anchorBottom
          />
        </div>
      </AbsoluteFill>

      {/* Right Orange Panel: Claude sharp side-glance */}
      <AbsoluteFill
        style={{
          backgroundColor: isPattern ? '#E8541A' : POP_ORANGE,
          clipPath: isPattern
            ? 'polygon(46% 0, 100% 0, 100% 100%, 54% 100%)'
            : 'polygon(54% 0, 100% 0, 100% 100%, 46% 100%)',
          transform: `translateX(${slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', right: isPattern ? 35 : 50, bottom: -30 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a2-eye-contact-freeze.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            breathPhase={1.7}
            cropScale={isPattern ? 1.24 : 1}
            cropOrigin="50% 26%"
            width={720}
            height={780}
            rotateDeg={isPattern && beatFlip % 2 === 1 ? 4 : 2}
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
          transform: `translateX(-50%) rotate(${isPattern ? '-4.6deg' : '4.2deg'})`,
        }}
      />

      {/* Keep only top ticker bar at reduced opacity so faces & ZhSubtitleBar stay clear */}
      <div style={{ opacity: 0.86 }}>
        <HazardTickerBar
          text={isPattern ? 'DELUSION OR REALITY // WHICH PATTERN?!' : 'STOP!! // THIS IS A TRAP? // EYE CONTACT!!'}
          frame={absFrame}
          top={18}
          bg={isPattern ? POP_INK : POP_RED}
          fg={isPattern ? POP_GOLD : '#FFFFFF'}
          speed={6}
        />
      </div>

      {!isPattern && (
        <>
          <div style={{ position: 'absolute', left: 96, top: 108 }}>
            <PopWordSticker
              text="ストップ！"
              enterFrame={absFrame - secToFrame(30.88)}
              bg={POP_RED}
              fg="#FFFFFF"
              fontSize={86}
              rotateDeg={-4}
              fromY={-100}
              fontFamily={POP_SERIF}
            />
          </div>
          <div style={{ position: 'absolute', right: 96, top: 120 }}>
            <PopWordSticker
              text="これは罠？"
              enterFrame={absFrame - secToFrame(31.85)}
              bg="#FFFFFF"
              fg={POP_INK}
              fontSize={72}
              rotateDeg={4}
              fromX={180}
            />
          </div>
          <div style={{ position: 'absolute', left: 460, top: 220, zIndex: 14 }}>
            <PopImpactSfxBadge
              text="ドン!!"
              enterFrame={absFrame - secToFrame(32.75)}
              durationFrames={78}
              rotateDeg={-10}
            />
          </div>
          <div style={{ position: 'absolute', left: '50%', bottom: 165, transform: 'translateX(-50%)', zIndex: 10 }}>
            <PopWordSticker
              text="君と目あった！"
              enterFrame={absFrame - secToFrame(32.75)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={82}
              rotateDeg={-2}
              fromY={80}
            />
          </div>
        </>
      )}

      {isPattern && (
        <>
          <div style={{ position: 'absolute', left: 110, top: 115 }}>
            <PopWordSticker
              text="妄想"
              enterFrame={absFrame - secToFrame(34.3)}
              bg={POP_CYAN}
              fg={POP_INK}
              fontSize={92}
              rotateDeg={-5}
            />
          </div>
          <div style={{ position: 'absolute', right: 110, top: 115 }}>
            <PopWordSticker
              text="現実"
              enterFrame={absFrame - secToFrame(34.8)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={92}
              rotateDeg={5}
            />
          </div>
          <div style={{ position: 'absolute', left: '50%', bottom: 165, transform: 'translateX(-50%)', zIndex: 10 }}>
            <PopWordSticker
              text="(どっちのパターンだ…？)"
              enterFrame={absFrame - secToFrame(35.55)}
              bg="#FFFFFF"
              fg={POP_INK}
              fontSize={64}
              rotateDeg={-1}
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
