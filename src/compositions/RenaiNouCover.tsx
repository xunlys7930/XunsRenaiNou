import type React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  POP_BLUE,
  POP_CREAM,
  POP_DISPLAY,
  POP_GOLD,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SANS,
  POP_SERIF,
  PopPaperGrainOverlay,
} from '../components/pop/PopGraphics.tsx';
import type { RenaiNouProps } from '../types/mv.ts';

const CoverHeaderTag: React.FC<{ fontSize?: number }> = ({ fontSize = 22 }) => (
  <div
    style={{
      display: 'inline-block',
      fontFamily: POP_DISPLAY,
      fontSize,
      letterSpacing: 3,
      color: POP_INK,
      borderBottom: `3px solid ${POP_INK}`,
      paddingBottom: 4,
      opacity: 0.85,
    }}
  >
    CASE #156 // FULL VER.
  </div>
);

const CrossedOutNo: React.FC<{ fontSize?: number }> = ({ fontSize = 72 }) => (
  <div
    style={{
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 8px',
      transform: 'rotate(-8deg)',
    }}
  >
    <span
      style={{
        fontFamily: POP_DISPLAY,
        fontSize,
        fontStyle: 'italic',
        fontWeight: 900,
        color: '#8B90A0',
        letterSpacing: 2,
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      NO
    </span>
    <svg
      viewBox="0 0 120 70"
      style={{
        position: 'absolute',
        inset: -8,
        width: 'calc(100% + 16px)',
        height: 'calc(100% + 16px)',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <path
        d="M 8 56 C 36 38 78 22 112 10"
        fill="none"
        stroke={POP_RED}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M 14 14 C 46 30 82 44 108 58"
        fill="none"
        stroke={POP_RED}
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

const HandCircledNou: React.FC<{
  fontSize?: number;
  bangSize?: number;
  strokePx?: number;
}> = ({ fontSize = 192, bangSize = 148, strokePx = 12 }) => (
  <div
    style={{
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'baseline',
      lineHeight: 0.96,
    }}
  >
    <div style={{ position: 'relative', display: 'inline-block', padding: '4px 10px' }}>
      <span
        style={{
          fontFamily: POP_SERIF,
          fontSize,
          fontWeight: 900,
          color: POP_RED,
          WebkitTextStroke: `${strokePx}px ${POP_INK}`,
          paintOrder: 'stroke fill',
          display: 'inline-block',
          transform: 'rotate(-3deg)',
        }}
      >
        脳
      </span>
      <svg
        viewBox="0 0 220 220"
        style={{
          position: 'absolute',
          left: '-14%',
          top: '-10%',
          width: '128%',
          height: '122%',
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        <path
          d="M 118 14 C 176 10 212 52 206 112 C 200 174 156 210 98 206 C 36 202 8 156 14 96 C 20 42 68 18 134 22"
          fill="none"
          stroke={POP_RED}
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.92"
        />
        <path
          d="M 128 24 C 180 28 202 72 194 124 C 186 172 138 198 86 194 C 34 190 16 142 26 88"
          fill="none"
          stroke={POP_RED}
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>
    </div>
    <span
      style={{
        fontFamily: POP_DISPLAY,
        fontSize: bangSize,
        fontWeight: 900,
        color: POP_GOLD,
        WebkitTextStroke: `${Math.max(8, strokePx - 2)}px ${POP_INK}`,
        paintOrder: 'stroke fill',
        display: 'inline-block',
        marginLeft: 6,
        transform: 'rotate(6deg)',
      }}
    >
      !!
    </span>
  </div>
);

const TegakiPvStamp: React.FC<{ fontSize?: number }> = ({ fontSize = 24 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: `3.5px solid #E63946`,
      borderRadius: 6,
      padding: '3px 10px',
      backgroundColor: 'rgba(250, 244, 232, 0.72)',
      boxShadow: 'inset 0 0 0 1.5px rgba(230, 57, 70, 0.55)',
      color: '#E63946',
      fontFamily: POP_SANS,
      fontSize,
      fontWeight: 900,
      letterSpacing: 1.5,
      transform: 'rotate(-6deg)',
      whiteSpace: 'nowrap',
    }}
  >
    手書PV
  </div>
);

const CoverTitleBlock: React.FC<{
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  compact?: boolean;
}> = ({ left, top, bottom, width, compact = false }) => {
  const kanjiSize = compact ? 132 : 178;
  const strokePx = compact ? 10 : 12;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        bottom,
        width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: compact ? 10 : 14,
        zIndex: 12,
      }}
    >
      <CoverHeaderTag fontSize={compact ? 20 : 22} />

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: compact ? 10 : 14,
          lineHeight: 0.98,
        }}
      >
        <span
          style={{
            fontFamily: POP_SERIF,
            fontSize: kanjiSize,
            fontWeight: 900,
            color: POP_BLUE,
            WebkitTextStroke: `${strokePx}px ${POP_INK}`,
            paintOrder: 'stroke fill',
            display: 'inline-block',
            transform: 'rotate(-4deg)',
          }}
        >
          恋
        </span>
        <span
          style={{
            fontFamily: POP_SERIF,
            fontSize: kanjiSize,
            fontWeight: 900,
            color: POP_ORANGE,
            WebkitTextStroke: `${strokePx}px ${POP_INK}`,
            paintOrder: 'stroke fill',
            display: 'inline-block',
            transform: 'rotate(2deg)',
          }}
        >
          愛
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 14 : 20,
          marginTop: compact ? -6 : -4,
        }}
      >
        <CrossedOutNo fontSize={compact ? 56 : 72} />
        <HandCircledNou
          fontSize={compact ? 144 : 192}
          bangSize={compact ? 114 : 148}
          strokePx={strokePx}
        />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 12 : 16,
          marginTop: compact ? 2 : 6,
        }}
      >
        <span
          style={{
            fontFamily: POP_SANS,
            fontSize: compact ? 28 : 34,
            fontWeight: 900,
            color: POP_INK,
            letterSpacing: 1.5,
            whiteSpace: 'nowrap',
          }}
        >
          DeepSeek × Claude
        </span>
        <TegakiPvStamp fontSize={compact ? 21 : 24} />
      </div>

      <div
        style={{
          fontFamily: POP_SERIF,
          fontSize: compact ? 19 : 22,
          fontWeight: 700,
          color: '#4A4E60',
          letterSpacing: 1,
        }}
      >
        NO？ いや、脳（ノウ）。
      </div>
    </div>
  );
};

export const RenaiNouCoverHero: React.FC<RenaiNouProps> = ({ availableAssets }) => {
  const heroPath = 'assets/pop/pop-cover-hero-v1.png';
  const hasHero = Boolean(availableAssets[heroPath]);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {hasHero ? (
        <Img
          src={staticFile(heroPath)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <AbsoluteFill
          style={{
            backgroundColor: POP_CREAM,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 120,
            fontFamily: POP_SANS,
            fontSize: 30,
            color: POP_INK,
          }}
        >
          Missing {heroPath}
        </AbsoluteFill>
      )}

      <CoverTitleBlock left={68} top={88} width={620} />
      <PopPaperGrainOverlay frame={0} />
    </AbsoluteFill>
  );
};

export const RenaiNouCover: React.FC<RenaiNouProps> = ({ availableAssets }) => {
  const sbPath = 'assets/pop/pop-cover-storyboard-v2.png';
  const hasSb = Boolean(availableAssets[sbPath]);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_CREAM, overflow: 'hidden' }}>
      {hasSb ? (
        <Img
          src={staticFile(sbPath)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <AbsoluteFill
          style={{
            backgroundColor: POP_CREAM,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 120,
            fontFamily: POP_SANS,
            fontSize: 30,
            color: POP_INK,
          }}
        >
          Missing {sbPath}
        </AbsoluteFill>
      )}

      <CoverTitleBlock left={56} bottom={52} width={575} compact />
      <PopPaperGrainOverlay frame={0} />
    </AbsoluteFill>
  );
};

export const RenaiNouCoverStoryboard = RenaiNouCover;
