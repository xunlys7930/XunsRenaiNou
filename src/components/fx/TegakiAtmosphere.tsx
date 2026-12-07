import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { PALETTE } from '../../theme/palette.ts';
import type { ShotSpec } from '../../types/mv.ts';

interface TegakiAtmosphereProps {
  shot: ShotSpec;
  frame: number;
  localFrame: number;
  beatImpulse: number;
  kickImpulse: number;
}

/**
 * Pre-baked static SVG paper grain & fine crosshatch tile (zero live SVG <filter> nodes
 * for deterministic, fast 60fps Remotion rendering).
 */
const PAPER_GRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <g fill="#4A342D" fill-opacity="0.13">
    <circle cx="9" cy="14" r="0.9"/>
    <circle cx="27" cy="6" r="0.7"/>
    <circle cx="44" cy="21" r="1.0"/>
    <circle cx="67" cy="11" r="0.8"/>
    <circle cx="84" cy="25" r="0.9"/>
    <circle cx="15" cy="43" r="0.8"/>
    <circle cx="38" cy="36" r="0.7"/>
    <circle cx="59" cy="49" r="1.0"/>
    <circle cx="79" cy="41" r="0.7"/>
    <circle cx="21" cy="68" r="0.9"/>
    <circle cx="47" cy="76" r="0.8"/>
    <circle cx="71" cy="64" r="1.0"/>
    <circle cx="89" cy="82" r="0.7"/>
    <circle cx="11" cy="88" r="0.8"/>
    <circle cx="63" cy="91" r="0.7"/>
  </g>
  <g stroke="#2E345F" stroke-opacity="0.09" stroke-width="0.75" stroke-linecap="round">
    <line x1="4" y1="28" x2="18" y2="24"/>
    <line x1="52" y1="8" x2="64" y2="16"/>
    <line x1="72" y1="30" x2="86" y2="27"/>
    <line x1="12" y1="58" x2="25" y2="62"/>
    <line x1="41" y1="53" x2="55" y2="48"/>
    <line x1="69" y1="78" x2="83" y2="73"/>
    <line x1="28" y1="85" x2="40" y2="90"/>
  </g>
</svg>`;

const PAPER_GRAIN_DATA_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(PAPER_GRAIN_SVG)}")`;

export const TegakiAtmosphere: React.FC<TegakiAtmosphereProps> = ({
  shot,
  frame,
  localFrame,
  kickImpulse,
}) => {
  // 12fps stepped paper grain shift for subtle scanned-cel animation feel
  const step12 = Math.floor(frame / 5);
  const grainOffsetX = (step12 * 17) % 192;
  const grainOffsetY = (step12 * 11) % 192;
  const grainOpacity = 0.22 + 0.04 * kickImpulse;

  const dur = Math.max(1, shot.endFrame - shot.startFrame);
  const transition = shot.transitionIn ?? 'none';

  // Mid-shot punchline flash synchronized with ShotStage snap-mid frame jump
  let snapFlashAlpha = 0;
  if (shot.frameStepMode === 'snap-mid') {
    const snapFrame = Math.floor(dur * 0.45);
    if (localFrame >= snapFrame && localFrame < snapFrame + 7) {
      snapFlashAlpha = interpolate(localFrame - snapFrame, [0, 7], [0.72, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Tiled watercolor/sketch paper grain overlay */}
      <AbsoluteFill
        style={{
          backgroundImage: PAPER_GRAIN_DATA_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '192px 192px',
          backgroundPosition: `${grainOffsetX}px ${grainOffsetY}px`,
          mixBlendMode: 'multiply',
          opacity: grainOpacity,
        }}
      />

      {/* Soft analog storybook edge vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(250, 247, 242, 0) 58%, rgba(46, 52, 95, 0.14) 100%)',
        }}
      />

      {/* Shot-entry hand-drawn wipe / flash / shutter transitions */}
      {(transition === 'wipe-blue' || transition === 'wipe-orange') && localFrame < 12 && (
        <WipeTransition
          color={transition === 'wipe-blue' ? PALETTE.fishBlue : PALETTE.claudeOrange}
          localFrame={localFrame}
        />
      )}

      {transition === 'flash-paper' && localFrame < 8 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#FFFDF8',
            opacity: interpolate(localFrame, [0, 8], [0.82, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />
      )}

      {transition === 'shutter-pop' && localFrame < 10 && (
        <ShutterTransition localFrame={localFrame} />
      )}

      {snapFlashAlpha > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#FFFDF8',
            opacity: snapFlashAlpha,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const WipeTransition: React.FC<{ color: string; localFrame: number }> = ({ color, localFrame }) => {
  const progress = interpolate(localFrame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Ease out cubic for snappy Japanese PV wipe exit
  const eased = 1 - Math.pow(1 - progress, 3);
  const shiftPct = eased * 130;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          bottom: '-10%',
          left: '-15%',
          width: '130%',
          transform: `translateX(${shiftPct.toFixed(2)}%) skewX(-12deg)`,
          display: 'flex',
        }}
      >
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ width: 34, backgroundColor: '#FAF7F2' }} />
        <div style={{ width: 14, backgroundColor: PALETTE.inkDark }} />
      </div>
    </AbsoluteFill>
  );
};

const ShutterTransition: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const barHeight = interpolate(localFrame, [0, 10], [120, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: barHeight,
          backgroundColor: '#1A1E33',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: barHeight,
          backgroundColor: '#1A1E33',
        }}
      />
    </AbsoluteFill>
  );
};
