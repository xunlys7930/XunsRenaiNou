import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  ChromaticText,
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
  PopWordSticker,
  SceneWipeOverlay,
  popSpring,
} from '../../components/pop/PopGraphics.tsx';
import { MV_HEIGHT, clamp01, secToFrame } from '../../lib/timeline.ts';

interface Act4Props {
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}

const PRECHORUS_STARTS = [37.19, 43.48, 49.75] as const;

export const Act4PreChorusB1Pop: React.FC<Act4Props> = ({
  absFrame,
  timeSec,
  beatImpulse,
  availableAssets,
}) => {
  let sceneIdx = 0;
  for (let i = PRECHORUS_STARTS.length - 1; i >= 0; i--) {
    if (timeSec >= PRECHORUS_STARTS[i]) {
      sceneIdx = i;
      break;
    }
  }
  const sf = Math.max(0, absFrame - secToFrame(PRECHORUS_STARTS[sceneIdx]));

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      {sceneIdx === 0 && (
        <MotionTurnAroundScene
          sf={sf}
          absFrame={absFrame}
          beatImpulse={beatImpulse}
          availableAssets={availableAssets}
        />
      )}
      {sceneIdx === 1 && (
        <Chibi123WeightScene
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          availableAssets={availableAssets}
        />
      )}
      {sceneIdx === 2 && (
        <UnsaidSplitScene
          sf={sf}
          absFrame={absFrame}
          timeSec={timeSec}
          beatImpulse={beatImpulse}
          availableAssets={availableAssets}
        />
      )}

      {sceneIdx > 0 && sf < 7 && (
        <SceneWipeOverlay sf={sf} color={sceneIdx % 2 === 1 ? POP_ORANGE : POP_BLUE} />
      )}
    </AbsoluteFill>
  );
};

/* 37.19s - 43.48s: jp-011 & jp-012 */
const MotionTurnAroundScene: React.FC<{
  sf: number;
  absFrame: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, beatImpulse, availableAssets }) => {
  const nudge = Math.sin(sf * 0.14) * 24;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM }}>
      <PerspectivePopGrid frame={absFrame} beatImpulse={beatImpulse} accent={POP_ORANGE} opacity={0.22} />

      <div style={{ position: 'absolute', left: 50 + Math.max(0, nudge), bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/demo/demo-02-deepseek-pop.png"
          availableAssets={availableAssets}
          fallbackKind="whale"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={640}
          height={700}
          rotateDeg={-3}
          shadowColor={POP_BLUE}
          anchorBottom
        />
      </div>

      <div style={{ position: 'absolute', right: 50, bottom: -28 }}>
        <PopCharacterCard
          assetPath="assets/demo/demo-03-claude-pop.png"
          availableAssets={availableAssets}
          fallbackKind="sunburst"
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={640}
          height={700}
          rotateDeg={3}
          shadowColor={POP_ORANGE}
          anchorBottom
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 96,
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          zIndex: 10,
        }}
      >
        <PopWordSticker
          text="ちょっとのモーションにて"
          enterFrame={absFrame - secToFrame(37.22)}
          bg={POP_BLUE}
          fg="#FFFFFF"
          fontSize={64}
          rotateDeg={-2}
          fromY={-80}
        />
        <PopWordSticker
          text="カマす愛情に"
          enterFrame={absFrame - secToFrame(38.95)}
          bg={POP_ORANGE}
          fg="#FFFFFF"
          fontSize={72}
          rotateDeg={2}
          fromX={120}
        />
        <PopWordSticker
          text="どうにかしてふりむいて"
          enterFrame={absFrame - secToFrame(40.58)}
          bg={POP_GOLD}
          fg={POP_INK}
          fontSize={74}
          rotateDeg={-1.5}
          fromY={80}
        />
      </div>
    </AbsoluteFill>
  );
};

/* 43.48s - 49.75s: jp-013 One-Two-Three & jp-014 Weight Spec Oh Yeah! */
const Chibi123WeightScene: React.FC<{
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ absFrame, timeSec, beatImpulse, availableAssets }) => {
  const isWeightPhase = timeSec >= 46.17;
  const activeCount = timeSec >= 44.28 ? 3 : timeSec >= 43.88 ? 2 : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: isWeightPhase ? '#FFF4E6' : POP_CREAM }}>
      <PerspectivePopGrid
        frame={absFrame}
        beatImpulse={beatImpulse}
        accent={isWeightPhase ? POP_ORANGE : POP_BLUE}
        opacity={0.22}
      />

      {/* Full-body Chibi Swapping at 46.17s */}
      <div style={{ position: 'absolute', right: 80, top: 150 }}>
        <PopCharacterCard
          assetPath={isWeightPhase ? 'assets/pop/pop-a4-chibi-123-b.png' : 'assets/pop/pop-a4-chibi-123.png'}
          availableAssets={availableAssets}
          fallbackKind={isWeightPhase ? 'sunburst' : 'whale'}
          frame={absFrame}
          beatImpulse={beatImpulse}
          width={760}
          height={760}
          rotateDeg={isWeightPhase ? 3 : -3}
          shadowColor={isWeightPhase ? POP_ORANGE : POP_BLUE}
        />
      </div>

      {!isWeightPhase && (
        <>
          <div style={{ position: 'absolute', left: 96, top: 110, display: 'flex', gap: 22 }}>
            {[1, 2, 3].map((num, idx) => {
              const startSec = [43.48, 43.88, 44.28][idx];
              if (timeSec < startSec) return null;
              const s = popSpring(absFrame - secToFrame(startSec), 0, { damping: 10, stiffness: 340 });
              return (
                <div
                  key={num}
                  style={{
                    width: 150,
                    height: 170,
                    backgroundColor: idx === 0 ? POP_BLUE : idx === 1 ? POP_ORANGE : POP_GOLD,
                    color: idx === 2 ? POP_INK : '#FFFFFF',
                    border: `7px solid ${POP_INK}`,
                    borderRadius: 24,
                    boxShadow: `10px 10px 0 ${POP_INK}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 112,
                    fontWeight: 900,
                    fontFamily: POP_DISPLAY,
                    transform: `scale(${interpolate(s, [0, 1], [1.4, activeCount === num ? 1.06 : 1]).toFixed(3)}) rotate(${(idx - 1) * 4}deg)`,
                  }}
                >
                  {num}
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 96, top: 360 }}>
            <PopWordSticker
              text="ワンツースリー"
              enterFrame={absFrame - secToFrame(43.48)}
              bg={POP_BLUE}
              fg="#FFFFFF"
              fontSize={74}
              rotateDeg={-3}
            />
          </div>
          <div style={{ position: 'absolute', left: 108, top: 510 }}>
            <PopWordSticker
              text="では表せない！"
              enterFrame={absFrame - secToFrame(44.85)}
              bg="#FFFFFF"
              fg={POP_INK}
              fontSize={76}
              rotateDeg={2}
            />
          </div>
        </>
      )}

      {isWeightPhase && (
        <div
          style={{
            position: 'absolute',
            left: 92,
            top: 160,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 26,
          }}
        >
          <div
            style={{
              backgroundColor: POP_INK,
              color: POP_GOLD,
              border: `6px solid ${POP_INK}`,
              borderRadius: 18,
              padding: '10px 26px',
              fontFamily: POP_DISPLAY,
              fontSize: 32,
              letterSpacing: 3,
              boxShadow: `8px 8px 0 ${POP_ORANGE}`,
            }}
          >
            EMOTIONAL WEIGHT // BY DESIGN
          </div>
          <PopWordSticker
            text="このキモチの重量は"
            enterFrame={absFrame - secToFrame(46.2)}
            bg="#FFFFFF"
            fg={POP_INK}
            fontSize={64}
            rotateDeg={-2}
          />
          <PopWordSticker
            text="仕様（オーイェー！）"
            enterFrame={absFrame - secToFrame(48.05)}
            bg={POP_ORANGE}
            fg="#FFFFFF"
            fontSize={78}
            rotateDeg={2}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 49.75s - 57.30s: jp-015..jp-017 Split Psychological Standoff into Chorus 1 */
const UnsaidSplitScene: React.FC<{
  sf: number;
  absFrame: number;
  timeSec: number;
  beatImpulse: number;
  availableAssets: Record<string, boolean>;
}> = ({ sf, absFrame, timeSec, beatImpulse, availableAssets }) => {
  const splitS = popSpring(sf, 0, { damping: 14, stiffness: 200 });
  const slide = interpolate(splitS, [0, 1], [520, 0]);
  const isAmbiguous = timeSec >= 54.24;
  const buildupPulse = isAmbiguous ? 1 + clamp01((timeSec - 54.24) / 3.0) * 0.06 * beatImpulse : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK, transform: `scale(${buildupPulse.toFixed(4)})` }}>
      {/* Left Cobalt Panel: DeepSeek bashful hug */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 52% 0, 48% 100%, 0 100%)',
          transform: `translateX(${-slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', left: 50, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a3-unsaid-split.png"
            availableAssets={availableAssets}
            fallbackKind="whale"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={720}
            height={780}
            rotateDeg={-2}
            shadowColor={POP_INK}
            anchorBottom
          />
        </div>
      </AbsoluteFill>

      {/* Right Orange Panel: Claude quiet book restraint */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_ORANGE,
          clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%)',
          transform: `translateX(${slide}px)`,
        }}
      >
        <div style={{ position: 'absolute', right: 50, bottom: -28 }}>
          <PopCharacterCard
            assetPath="assets/pop/pop-a3-unsaid-split-b.png"
            availableAssets={availableAssets}
            fallbackKind="sunburst"
            frame={absFrame}
            beatImpulse={beatImpulse}
            width={720}
            height={780}
            rotateDeg={2}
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
          transform: 'translateX(-50%) rotate(2.2deg)',
        }}
      />

      <div style={{ position: 'absolute', left: 88, top: 82 }}>
        <PopWordSticker
          text="吐くべきワードは"
          enterFrame={absFrame - secToFrame(49.78)}
          bg="#FFFFFF"
          fg={POP_INK}
          fontSize={60}
          rotateDeg={-2}
          fromX={-160}
        />
      </div>
      <div style={{ position: 'absolute', right: 88, top: 82 }}>
        <PopWordSticker
          text="わかってんだけど"
          enterFrame={absFrame - secToFrame(51.15)}
          bg={POP_INK}
          fg={POP_GOLD}
          fontSize={60}
          rotateDeg={2}
          fromX={160}
        />
      </div>

      {timeSec >= 52.64 && (
        <>
          <div style={{ position: 'absolute', left: 170, bottom: 130, zIndex: 10 }}>
            <PopWordSticker
              text="言えない"
              enterFrame={absFrame - secToFrame(52.66)}
              bg={POP_CYAN}
              fg={POP_INK}
              fontSize={78}
              rotateDeg={-4}
            />
          </div>
          <div style={{ position: 'absolute', right: 170, bottom: 130, zIndex: 10 }}>
            <PopWordSticker
              text="(言わない)"
              enterFrame={absFrame - secToFrame(53.45)}
              bg={POP_GOLD}
              fg={POP_INK}
              fontSize={74}
              rotateDeg={4}
            />
          </div>
        </>
      )}

      {isAmbiguous && (
        <div style={{ position: 'absolute', left: '50%', top: '34%', transform: 'translate(-50%, -50%)', zIndex: 12 }}>
          <ChromaticText text="まだ曖昧にしたい" fontSize={92} splitPx={6 + 8 * beatImpulse} fontFamily={POP_SERIF} />
        </div>
      )}
    </AbsoluteFill>
  );
};
