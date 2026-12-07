import type React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  LiveSvgHeart,
  POP_BLUE,
  POP_CREAM,
  POP_CYAN,
  POP_GOLD,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SANS,
  POP_SERIF,
  PopCharacterCard,
} from '../components/pop/PopGraphics.tsx';
import { MV_HEIGHT, MV_WIDTH } from '../lib/timeline.ts';
import type { RenaiNouProps } from '../types/mv.ts';

export const RenaiNouCover: React.FC<RenaiNouProps> = ({ availableAssets }) => {
  const hasWhaleEmblem = Boolean(availableAssets['assets/pop/pop-emblems-duo.png']);
  const hasCrabEmblem = Boolean(availableAssets['assets/pop/pop-emblems-duo-b.png']);

  return (
    <AbsoluteFill style={{ backgroundColor: POP_INK, overflow: 'hidden' }}>
      {/* Left Cobalt Panel */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_BLUE,
          clipPath: 'polygon(0 0, 56% 0, 44% 100%, 0 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.16,
            backgroundImage:
              'repeating-linear-gradient(45deg, #4CC9F0 0px, #4CC9F0 18px, transparent 18px, transparent 44px)',
          }}
        />
      </AbsoluteFill>

      {/* Right Orange Panel */}
      <AbsoluteFill
        style={{
          backgroundColor: POP_ORANGE,
          clipPath: 'polygon(56% 0, 100% 0, 100% 100%, 44% 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.2,
            backgroundImage: `radial-gradient(${POP_GOLD} 7px, transparent 7px)`,
            backgroundSize: '36px 36px',
          }}
        />
      </AbsoluteFill>

      {/* Center Bold Diagonal Divider */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: -80,
          width: 22,
          height: MV_HEIGHT + 160,
          backgroundColor: POP_INK,
          transform: 'translateX(-50%) rotate(6.3deg)',
        }}
      />

      {/* Comic Radial Speed Lines */}
      <svg
        width={MV_WIDTH}
        height={MV_HEIGHT}
        viewBox="-960 -540 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: 0.22, pointerEvents: 'none' }}
      >
        {Array.from({ length: 28 }, (_, i) => (
          <polygon
            key={i}
            points="-22,0 0,-1350 22,0"
            fill={i % 2 === 0 ? '#FFFFFF' : POP_GOLD}
            transform={`rotate(${(i / 28) * 360})`}
          />
        ))}
      </svg>

      {/* Center Cream Spotlight Backing */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '57%',
          width: 1080,
          height: 820,
          borderRadius: '50%',
          backgroundColor: POP_CREAM,
          border: `10px solid ${POP_INK}`,
          boxShadow: `18px 18px 0 ${POP_INK}`,
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Top Corner Emblems */}
      {hasWhaleEmblem && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 42,
            transform: 'rotate(-8deg)',
            filter: `drop-shadow(8px 8px 0 ${POP_INK})`,
          }}
        >
          <Img
            src={staticFile('assets/pop/pop-emblems-duo.png')}
            style={{ width: 220, height: 220, objectFit: 'contain' }}
          />
        </div>
      )}
      {hasCrabEmblem && (
        <div
          style={{
            position: 'absolute',
            right: 52,
            top: 42,
            transform: 'rotate(8deg)',
            filter: `drop-shadow(8px 8px 0 ${POP_INK})`,
          }}
        >
          <Img
            src={staticFile('assets/pop/pop-emblems-duo-b.png')}
            style={{ width: 220, height: 220, objectFit: 'contain' }}
          />
        </div>
      )}

      {/* Center Duo Embrace Hero (replaces oversized thumb pose) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 0,
          transform: 'translateX(-50%)',
        }}
      >
        <PopCharacterCard
          assetPath="assets/pop/pop-c5-confession-embrace-b.png"
          availableAssets={availableAssets}
          fallbackKind="duo"
          frame={180}
          beatImpulse={0.35}
          width={1020}
          height={740}
          shadowColor={POP_RED}
          anchorBottom
        />
      </div>

      {/* Decorative Floating Hearts */}
      <div style={{ position: 'absolute', left: 120, bottom: 130, transform: 'rotate(-14deg)' }}>
        <LiveSvgHeart progress={1} size={130} color={POP_RED} />
      </div>
      <div style={{ position: 'absolute', right: 120, bottom: 130, transform: 'rotate(14deg)' }}>
        <LiveSvgHeart progress={1} size={130} color={POP_GOLD} />
      </div>

      {/* High-Contrast Thumbnail Title Banner */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 32,
          transform: 'translateX(-50%) rotate(-2deg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 12,
            fontSize: 176,
            fontWeight: 900,
            fontFamily: POP_SERIF,
            lineHeight: 0.96,
            WebkitTextStroke: `18px ${POP_INK}`,
            paintOrder: 'stroke fill',
            filter: `drop-shadow(14px 14px 0 ${POP_INK})`,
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
            border: `6px solid ${POP_INK}`,
            borderRadius: 999,
            padding: '7px 32px',
            fontFamily: POP_SANS,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 3,
            boxShadow: `8px 8px 0 ${POP_RED}`,
            whiteSpace: 'nowrap',
          }}
        >
          DEEPSEEK × CLAUDE // 手书 MV
        </div>
      </div>
    </AbsoluteFill>
  );
};
