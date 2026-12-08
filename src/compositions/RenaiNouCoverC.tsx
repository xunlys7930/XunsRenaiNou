import type React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { POP_CREAM, POP_GRAIN_URI, POP_INK, POP_ORANGE, POP_RED, POP_SERIF } from '../components/pop/PopGraphics.tsx';
import type { RenaiNouProps } from '../types/mv.ts';

const PEN = '"STKaiti","KaiTi","Yu Mincho",serif';

/**
 * Cover concept C — 日系手书留白 + 超大近景 + 竖排标题 + "NO 改成 脳" 玩梗.
 * 纯代码、零新图；主体用分辨率最高的 pop-c6-finale-call-response-b（1148×1088）。
 */
export const RenaiNouCoverC: React.FC<RenaiNouProps> = ({ availableAssets }) => {
  const hero = 'assets/pop/pop-c6-finale-call-response-b.png';
  const hasHero = Boolean(availableAssets[hero]);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {/* warm paper light */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(75% 85% at 74% 42%, #FFFFFF 0%, ${POP_CREAM} 46%, #F2E7D3 100%)`,
        }}
      />
      {/* soft halftone */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(rgba(20,23,36,0.10) 2px, transparent 2px)`,
          backgroundSize: '18px 18px',
          opacity: 0.16,
          maskImage: 'radial-gradient(60% 60% at 20% 30%, black, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(60% 60% at 20% 30%, black, transparent 78%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: POP_GRAIN_URI,
          backgroundSize: '48px 48px',
          opacity: 0.45,
          mixBlendMode: 'multiply',
        }}
      />

      {/* hero: bleeds off the right and bottom edges */}
      {hasHero && (
        <div
          style={{
            position: 'absolute',
            right: -150,
            bottom: -140,
            width: 1420,
            height: 1346,
            transform: 'rotate(-2deg)',
            filter: 'drop-shadow(-18px 22px 30px rgba(20,23,36,0.16))',
          }}
        >
          <Img
            src={staticFile(hero)}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      )}

      {/* vertical title */}
      <div
        style={{
          position: 'absolute',
          left: 114,
          top: 78,
          writingMode: 'vertical-rl',
          fontFamily: POP_SERIF,
          fontSize: 292,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: 10,
          color: POP_INK,
          textShadow: '4px 5px 0 rgba(20,23,36,0.12)',
        }}
      >
        恋愛
        <span style={{ color: POP_RED }}>脳</span>
      </div>

      {/* the gag: NO crossed out, 脳 written over it */}
      <div
        style={{
          position: 'absolute',
          left: 452,
          top: 596,
          transform: 'rotate(-6deg)',
          fontFamily: PEN,
          fontSize: 76,
          color: 'rgba(20,23,36,0.42)',
        }}
      >
        NO
        <div
          style={{
            position: 'absolute',
            left: -12,
            top: 44,
            width: 150,
            height: 7,
            backgroundColor: POP_RED,
            opacity: 0.85,
            transform: 'rotate(-9deg)',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 486,
          top: 640,
          transform: 'rotate(-8deg)',
          fontFamily: PEN,
          fontSize: 92,
          fontWeight: 900,
          color: POP_RED,
          textShadow: '3px 4px 0 rgba(20,23,36,0.14)',
        }}
      >
        脳!!
      </div>

      {/* pencil circle around the red 脳 of the title */}
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 780,
          width: 268,
          height: 268,
          border: '5px solid rgba(255,42,85,0.55)',
          borderRadius: '52% 48% 45% 55% / 50% 56% 44% 50%',
          transform: 'rotate(-7deg)',
        }}
      />

      {/* vertical side copy */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 118,
          writingMode: 'vertical-rl',
          fontFamily: PEN,
          fontSize: 30,
          letterSpacing: 4,
          color: 'rgba(20,23,36,0.55)',
        }}
      >
        DeepSeek × Claude ・ 手書PV
      </div>

      {/* red diagnosis stamp */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          bottom: 58,
          width: 86,
          height: 86,
          backgroundColor: POP_RED,
          borderRadius: 10,
          transform: 'rotate(-7deg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '4px 4px 0 rgba(20,23,36,0.18)',
          opacity: 0.92,
        }}
      >
        <span
          style={{
            fontFamily: POP_SERIF,
            fontSize: 60,
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 1,
          }}
        >
          脳
        </span>
      </div>

      {/* small handwritten date, above the seal */}
      <div
        style={{
          position: 'absolute',
          left: 46,
          top: 664,
          writingMode: 'vertical-rl',
          fontFamily: PEN,
          fontSize: 24,
          letterSpacing: 3,
          color: 'rgba(20,23,36,0.45)',
        }}
      >
        2026.12.08 ・ 非公式
      </div>

      {/* tiny orange accent bar to keep the pop identity */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          bottom: 210,
          width: 8,
          height: 150,
          backgroundColor: POP_ORANGE,
          opacity: 0.85,
        }}
      />
    </AbsoluteFill>
  );
};
