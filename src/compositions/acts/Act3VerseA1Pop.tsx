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
  POP_SERIF,
  PerspectivePopGrid,
  PopCharacterCard,
  PopWordSticker,
  SceneWipeOverlay,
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

      {sceneIdx > 0 && sf < 7 && (
        <SceneWipeOverlay sf={sf} color={sceneIdx % 2 === 1 ? POP_BLUE : POP_RED} />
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

  return (
    <AbsoluteFill style={{ backgroundColor: isBusted ? '#FFF0EB' : POP_CREAM }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${isBusted ? POP_RED : POP_BLUE} 5px, transparent 5px)`,
          backgroundSize: '38px 38px',
          opacity: 0.14,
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
          transform: 'rotate(-1.5deg)',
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
          <span>CLINICAL MEMO // CASE #005</span>
          <span style={{ color: isBusted ? POP_RED : POP_CYAN }}>
            {isBusted ? 'ABNORMAL!!' : 'CRITICAL'}
          </span>
        </div>
        <div style={{ marginTop: 18, fontSize: 32, fontWeight: 900, color: POP_INK, lineHeight: 1.55 }}>
          <div>SYMPTOM: ラブが重症（恋心重度依赖）</div>
          <div>PROGNOSIS: 寛解困難（难以好转）</div>
          <div style={{ color: isBusted ? POP_RED : POP_ORANGE }}>
            COMPOSURE: {isBusted ? 'PANIC // 装作平常失败！' : 'PEEKING...'}
          </div>
        </div>
      </div>

      {/* Bottom-right Bottom-anchored DeepSeek Rice Bowl Swap */}
      <div style={{ position: 'absolute', right: 70, bottom: -28 }}>
        <PopCharacterCard
          assetPath={bowlAsset}
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={820}
          rotateDeg={isBusted ? 3 : -2}
          shadowColor={isBusted ? POP_RED : POP_BLUE}
          anchorBottom
        />
      </div>

      {/* Kinetic stickers clear above ZhSubtitleBar */}
      <div style={{ position: 'absolute', left: 90, top: 430, display: 'flex', flexDirection: 'column', gap: 22 }}>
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
        <div style={{ position: 'absolute', left: 100, bottom: 96, zIndex: 10 }}>
          <PopWordSticker
            text="(繕って正常ではいられない)"
            enterFrame={phaseF}
            bg={POP_GOLD}
            fg={POP_INK}
            fontSize={58}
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

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_BLUE} opacity={0.22} />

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
          boxShadow: `12px 12px 0 ${POP_BLUE}`,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <LiveSvgHeart progress={heartProg} size={150} color={POP_BLUE} />
        <div>
          <div style={{ fontFamily: POP_DISPLAY, fontSize: 28, color: POP_ORANGE, letterSpacing: 2 }}>
            ADDRESS FIELD // UNDEFINED
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: POP_INK, marginTop: 6 }}>
            TO: [ BLANK ]
          </div>
        </div>
      </div>

      {/* Right character */}
      <div style={{ position: 'absolute', right: 80, bottom: isResponse ? 110 : -28 }}>
        <PopCharacterCard
          assetPath={isResponse ? 'assets/pop/pop-a4-chibi-123.png' : panicAsset}
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={isResponse ? 660 : 720}
          height={isResponse ? 680 : 800}
          rotateDeg={isResponse ? 3 : -2}
          shadowColor={isResponse ? POP_GOLD : POP_BLUE}
          anchorBottom={!isResponse}
        />
      </div>

      <div style={{ position: 'absolute', left: 96, top: 340, display: 'flex', flexDirection: 'column', gap: 22 }}>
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

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK }}>
      {/* Left Cobalt Panel: DeepSeek frozen! */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 54% 0, 46% 100%, 0 100%)',
          transform: `translateX(${-slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', left: 50, bottom: -30 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a2-eye-contact-freeze-b.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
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
          backgroundColor: POP_ORANGE,
          clipPath: 'polygon(54% 0, 100% 0, 100% 100%, 46% 100%)',
          transform: `translateX(${slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', right: 50, bottom: -30 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a2-eye-contact-freeze.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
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
          transform: 'translateX(-50%) rotate(4.2deg)',
        }}
      />

      <HazardTickerBar
        text="STOP!! // THIS IS A TRAP? // EYE CONTACT!!"
        frame={absFrame}
        top={18}
        bg={POP_RED}
        fg="#FFFFFF"
        speed={6}
      />
      <HazardTickerBar
        text="DELUSION OR REALITY // WHICH PATTERN IS THIS?!"
        frame={absFrame}
        bottom={78}
        bg={POP_INK}
        fg={POP_GOLD}
        speed={-5.5}
      />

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
