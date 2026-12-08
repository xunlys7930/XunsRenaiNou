import type React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { clamp01, sampleFrameBand, secToFrame } from '../../lib/timeline.ts';
import type { FrameCurves } from '../../types/mv.ts';

export const POP_INK = '#141724';
export const POP_CREAM = '#FAF4E8';
export const POP_BLUE = '#1F6FEB';
export const POP_CYAN = '#4CC9F0';
export const POP_ORANGE = '#FF6A2B';
export const POP_GOLD = '#FFB703';
export const POP_RED = '#FF2A55';

export const POP_SANS = '"Noto Sans SC Black", "Yu Gothic", "Arial Black", sans-serif';
export const POP_SERIF = '"Noto Serif SC Black", "Yu Mincho", serif';
export const POP_DISPLAY = '"Impact", "Arial Black", sans-serif';

/** Pre-baked compact dot/grain tile (zero live SVG <filter> for crisp 60fps speed). */
const POP_GRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <circle cx="8" cy="10" r="0.9" fill="#141724" fill-opacity="0.14"/>
  <circle cx="31" cy="7" r="0.8" fill="#141724" fill-opacity="0.10"/>
  <circle cx="19" cy="26" r="1.0" fill="#141724" fill-opacity="0.12"/>
  <circle cx="42" cy="31" r="0.8" fill="#141724" fill-opacity="0.14"/>
  <circle cx="11" cy="41" r="0.9" fill="#141724" fill-opacity="0.10"/>
  <circle cx="36" cy="43" r="0.7" fill="#141724" fill-opacity="0.12"/>
</svg>`;

export const POP_GRAIN_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(POP_GRAIN_SVG)}")`;

export function popSpring(
  frame: number,
  delay = 0,
  config: { damping?: number; stiffness?: number; mass?: number } = {}
): number {
  return spring({
    frame: Math.max(0, frame - delay),
    fps: 60,
    config: {
      damping: config.damping ?? 13,
      stiffness: config.stiffness ?? 240,
      mass: config.mass ?? 0.65,
    },
  });
}

export const PerspectivePopGrid: React.FC<{
  frame: number;
  beatImpulse: number;
  accent?: string;
  opacity?: number;
}> = ({ frame, beatImpulse, accent = POP_BLUE, opacity = 0.24 }) => {
  const scrollPx = (frame * 5.2) % 96;
  return (
    <div
      style={{
        position: 'absolute',
        left: -260,
        right: -260,
        bottom: -240,
        height: 760,
        perspective: '880px',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '130%',
          transform: `rotateX(63deg) translateY(${scrollPx.toFixed(1)}px) scale(${(1 + 0.03 * beatImpulse).toFixed(3)})`,
          transformOrigin: '50% 80%',
          opacity,
          backgroundImage: `linear-gradient(${accent} 3px, transparent 3px), linear-gradient(90deg, ${accent} 3px, transparent 3px)`,
          backgroundSize: '96px 96px',
        }}
      />
    </div>
  );
};

export const AudioSpectrumBars: React.FC<{
  frameCurves: FrameCurves | null;
  frame: number;
  beatImpulse: number;
  barCount?: number;
  height?: number;
  leftColor?: string;
  rightColor?: string;
}> = ({
  frameCurves,
  frame,
  beatImpulse,
  barCount = 32,
  height = 240,
  leftColor = POP_BLUE,
  rightColor = POP_ORANGE,
}) => {
  const bands: Array<'subBass' | 'bass' | 'lowMid' | 'vocal' | 'high'> = [
    'subBass',
    'bass',
    'lowMid',
    'vocal',
    'high',
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 10,
        height,
        width: '100%',
        pointerEvents: 'none',
      }}
    >
      {Array.from({ length: barCount }, (_, i) => {
        const half = barCount / 2;
        const distNorm = Math.abs(i - (half - 0.5)) / half;
        const bandIdx = Math.min(4, Math.floor(distNorm * 5));
        const bandVal = sampleFrameBand(frameCurves, frame, bands[bandIdx], 0.45);
        const harmonicRipple = 0.72 + 0.28 * Math.sin(frame * 0.35 + i * 0.85);
        const hRatio = clamp01(0.16 + bandVal * 0.72 * harmonicRipple + beatImpulse * 0.22);
        const barColor = i < half ? leftColor : rightColor;
        return (
          <div
            key={i}
            style={{
              width: 26,
              height: Math.max(14, Math.round(hRatio * height)),
              backgroundColor: barColor,
              border: `3px solid ${POP_INK}`,
              borderRadius: '8px 8px 0 0',
              boxShadow: `4px 0 0 ${POP_INK}`,
            }}
          />
        );
      })}
    </div>
  );
};

export const RadialSpectrumRing: React.FC<{
  frameCurves: FrameCurves | null;
  frame: number;
  beatImpulse: number;
  radius?: number;
  bars?: number;
}> = ({ frameCurves, frame, beatImpulse, radius = 340, bars = 40 }) => {
  const bass = sampleFrameBand(frameCurves, frame, 'bass', 0.5);
  const vocal = sampleFrameBand(frameCurves, frame, 'vocal', 0.5);
  const high = sampleFrameBand(frameCurves, frame, 'high', 0.4);
  const spin = (frame * 0.45) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: radius * 2.6,
        height: radius * 2.6,
        transform: `translate(-50%, -50%) rotate(${spin.toFixed(2)}deg)`,
        pointerEvents: 'none',
      }}
    >
      <svg width={radius * 2.6} height={radius * 2.6} viewBox="-500 -500 1000 1000">
        {Array.from({ length: bars }, (_, i) => {
          const deg = (i / bars) * 360;
          const wave = 0.5 + 0.5 * Math.sin(frame * 0.28 + i * 0.65);
          const energy = i % 3 === 0 ? bass : i % 3 === 1 ? vocal : high;
          const len = 32 + (energy * 95 + beatImpulse * 45) * (0.65 + 0.35 * wave);
          const color = i % 2 === 0 ? POP_BLUE : POP_ORANGE;
          return (
            <line
              key={i}
              x1={0}
              y1={-310}
              x2={0}
              y2={-310 - len}
              stroke={color}
              strokeWidth={14}
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const LiveSvgHeart: React.FC<{
  progress: number;
  size?: number;
  color?: string;
}> = ({ progress, size = 340, color = POP_RED }) => {
  const p = clamp01(progress);
  const pathLen = 620;
  const dashOffset = pathLen * (1 - p);
  const fillAlpha = clamp01((p - 0.55) / 0.45);
  return (
    <svg width={size} height={size} viewBox="0 0 240 220" style={{ overflow: 'visible' }}>
      <path
        d="M120 198 C120 198 22 132 22 70 C22 36 49 16 78 16 C99 16 113 28 120 44 C127 28 141 16 162 16 C191 16 218 36 218 70 C218 132 120 198 120 198 Z"
        fill={color}
        fillOpacity={fillAlpha * 0.92}
        stroke={POP_INK}
        strokeWidth={14}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={pathLen}
        strokeDashoffset={dashOffset}
      />
      {fillAlpha > 0.2 && (
        <path
          d="M54 62 C54 46 66 36 80 36"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={fillAlpha}
        />
      )}
    </svg>
  );
};

export const LiveSvgCross: React.FC<{
  progress: number;
  size?: number;
  color?: string;
}> = ({ progress, size = 380, color = POP_RED }) => {
  const p1 = clamp01(progress * 2);
  const p2 = clamp01((progress - 0.35) * 1.8);
  const len = 300;
  return (
    <svg width={size} height={size} viewBox="0 0 220 220" style={{ overflow: 'visible' }}>
      <line
        x1={28}
        y1={28}
        x2={192}
        y2={192}
        stroke={POP_INK}
        strokeWidth={34}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p1)}
      />
      <line
        x1={28}
        y1={28}
        x2={192}
        y2={192}
        stroke={color}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p1)}
      />
      <line
        x1={192}
        y1={28}
        x2={28}
        y2={192}
        stroke={POP_INK}
        strokeWidth={34}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p2)}
      />
      <line
        x1={192}
        y1={28}
        x2={28}
        y2={192}
        stroke={color}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p2)}
      />
    </svg>
  );
};

export const PopSunburstWheel: React.FC<{
  size?: number;
  rotationDeg?: number;
  primary?: string;
  secondary?: string;
}> = ({ size = 560, rotationDeg = 0, primary = POP_GOLD, secondary = POP_ORANGE }) => {
  const spikes = 16;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-250 -250 500 500"
      style={{ transform: `rotate(${rotationDeg.toFixed(2)}deg)` }}
    >
      {Array.from({ length: spikes }, (_, i) => {
        const ang = (i / spikes) * 360;
        const fill = i % 2 === 0 ? primary : secondary;
        return (
          <polygon
            key={i}
            points="-18,-135 0,-235 18,-135"
            fill={fill}
            stroke={POP_INK}
            strokeWidth={6}
            strokeLinejoin="round"
            transform={`rotate(${ang})`}
          />
        );
      })}
      <circle cx={0} cy={0} r={128} fill={POP_CREAM} stroke={POP_INK} strokeWidth={10} />
      <circle cx={0} cy={0} r={88} fill={primary} stroke={POP_INK} strokeWidth={8} />
    </svg>
  );
};

export const PopWhaleEmblem: React.FC<{
  size?: number;
  tiltDeg?: number;
  accent?: string;
}> = ({ size = 460, tiltDeg = 0, accent = POP_BLUE }) => (
  <svg
    width={size}
    height={size}
    viewBox="-220 -220 440 440"
    style={{ transform: `rotate(${tiltDeg.toFixed(2)}deg)` }}
  >
    <circle cx={0} cy={0} r={190} fill={POP_CREAM} stroke={POP_INK} strokeWidth={12} />
    <circle
      cx={0}
      cy={0}
      r={164}
      fill="none"
      stroke={POP_CYAN}
      strokeWidth={10}
      strokeDasharray="24 14"
    />
    {/* Bold pop whale tail silhouette */}
    <path
      d="M-18 130 C-18 55 -16 10 -45 -24 C-78 -62 -136 -56 -146 -110 C-102 -114 -50 -92 -12 -46 C-4 -54 4 -54 12 -46 C50 -92 102 -114 146 -110 C136 -56 78 -62 45 -24 C16 10 18 55 18 130 Z"
      fill={accent}
      stroke={POP_INK}
      strokeWidth={12}
      strokeLinejoin="round"
    />
    {/* Highlight fin line */}
    <path
      d="M-112 -88 C-74 -84 -42 -68 -20 -42"
      fill="none"
      stroke={POP_CYAN}
      strokeWidth={8}
      strokeLinecap="round"
    />
  </svg>
);

export const HazardTickerBar: React.FC<{
  text: string;
  frame: number;
  bg?: string;
  fg?: string;
  rotateDeg?: number;
  speed?: number;
  top?: number | string;
  bottom?: number | string;
}> = ({
  text,
  frame,
  bg = POP_INK,
  fg = POP_GOLD,
  rotateDeg = 0,
  speed = 4.5,
  top,
  bottom,
}) => {
  const repeated = `${text}   ★   ${text}   ★   ${text}   ★   ${text}   ★   ${text}   ★   `;
  const offset = (frame * speed) % 900;
  return (
    <div
      style={{
        position: 'absolute',
        left: '-12%',
        right: '-12%',
        top,
        bottom,
        height: 58,
        backgroundColor: bg,
        borderTop: `5px solid ${POP_INK}`,
        borderBottom: `5px solid ${POP_INK}`,
        transform: `rotate(${rotateDeg}deg)`,
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        boxShadow: `0 8px 0 rgba(20, 23, 36, 0.25)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          whiteSpace: 'nowrap',
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 4,
          fontFamily: POP_DISPLAY,
          color: fg,
          transform: `translateX(-${offset.toFixed(1)}px)`,
        }}
      >
        {repeated}
      </div>
    </div>
  );
};

export const ChromaticText: React.FC<{
  text: string;
  fontSize: number;
  splitPx?: number;
  color?: string;
  fontFamily?: string;
  letterSpacing?: number;
}> = ({
  text,
  fontSize,
  splitPx = 8,
  color = '#FFFFFF',
  fontFamily = POP_SERIF,
  letterSpacing = 6,
}) => {
  const baseStyle: React.CSSProperties = {
    fontSize,
    fontWeight: 900,
    fontFamily,
    letterSpacing,
    lineHeight: 1.02,
    whiteSpace: 'nowrap',
    userSelect: 'none',
  };
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {splitPx > 0.2 && (
        <>
          <div
            style={{
              ...baseStyle,
              position: 'absolute',
              inset: 0,
              color: POP_CYAN,
              transform: `translate(${-splitPx}px, ${(-splitPx * 0.35).toFixed(1)}px)`,
              opacity: 0.9,
            }}
          >
            {text}
          </div>
          <div
            style={{
              ...baseStyle,
              position: 'absolute',
              inset: 0,
              color: POP_RED,
              transform: `translate(${splitPx}px, ${(splitPx * 0.35).toFixed(1)}px)`,
              opacity: 0.9,
            }}
          >
            {text}
          </div>
        </>
      )}
      <div
        style={{
          ...baseStyle,
          position: 'relative',
          color,
          WebkitTextStroke: `10px ${POP_INK}`,
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export type PopMotionMode = 'pop' | 'tender' | 'shock' | 'float';

export const PopCharacterCard: React.FC<{
  assetPath?: string;
  availableAssets: Record<string, boolean>;
  fallbackKind: 'whale' | 'sunburst' | 'duo';
  frame: number;
  beatImpulse: number;
  width?: number;
  height?: number;
  rotateDeg?: number;
  scale?: number;
  shadowColor?: string;
  anchorBottom?: boolean;
  overlay?: React.ReactNode;
  motionMode?: PopMotionMode;
  breathPhase?: number;
  shockFrames?: number;
  smearFrame?: number;
  cropScale?: number;
  cropOrigin?: string;
}> = ({
  assetPath,
  availableAssets,
  fallbackKind,
  frame,
  beatImpulse,
  width = 760,
  height = 760,
  rotateDeg = 0,
  scale = 1,
  shadowColor = POP_INK,
  anchorBottom = false,
  overlay,
  motionMode = 'pop',
  breathPhase = 0,
  shockFrames = -1,
  smearFrame = -1,
  cropScale = 1,
  cropOrigin = '50% 50%',
}) => {
  const hasPng = Boolean(assetPath && availableAssets[assetPath]);
  const isTender = motionMode === 'tender';
  const isFloat = motionMode === 'float';
  const isShock = motionMode === 'shock';

  let sqX = scale;
  let sqY = scale;
  let hopY = 0;
  let stepRot = rotateDeg;
  let shockX = 0;
  let skewDeg = 0;

  if (isTender) {
    const breath = Math.sin(frame * 0.042 + breathPhase);
    const breathSc = 1 + 0.012 * breath;
    sqX = scale * breathSc;
    sqY = scale * breathSc;
    hopY = breath * 5;
    stepRot = rotateDeg + Math.sin(frame * 0.032 + breathPhase) * 0.75;
  } else if (isFloat) {
    const floatWave = Math.sin(frame * 0.06 + breathPhase);
    const floatSc = 1 + 0.014 * Math.sin(frame * 0.045 + breathPhase);
    sqX = scale * floatSc;
    sqY = scale * floatSc;
    hopY = floatWave * 11;
    stepRot = rotateDeg + Math.sin(frame * 0.045 + breathPhase) * 2.2;
  } else {
    const breath = Math.sin(frame * 0.052 + breathPhase);
    const breathSc = 1 + 0.011 * breath;
    sqX = scale * breathSc * (1 + 0.025 * beatImpulse);
    sqY = scale * breathSc * (1 - 0.02 * beatImpulse);
    hopY = (anchorBottom ? -10 : -14) * beatImpulse + breath * 3.5;
    stepRot =
      rotateDeg +
      (Math.floor(frame / 15) % 2 === 0 ? -1.4 : 1.4) +
      Math.sin(frame * 0.038 + breathPhase) * 0.35;
    if (isShock && shockFrames >= 0 && shockFrames < 14) {
      shockX = Math.sin(shockFrames * 2.4) * (1 - shockFrames / 14) * 9;
    }
  }

  if (smearFrame === 0) {
    sqX *= 1.15;
    sqY *= 0.91;
    stepRot += 5.5;
    shockX += 10;
    skewDeg = -6;
  } else if (smearFrame === 1) {
    sqX *= 1.09;
    sqY *= 0.94;
    stepRot -= 4;
    shockX -= 8;
    skewDeg = 4;
  } else if (smearFrame === 2) {
    sqX *= 1.03;
    sqY *= 0.98;
    stepRot += 2;
    skewDeg = -2;
  }

  if (hasPng && assetPath) {
    // Crisp white sticker border + hard comic block shadow via layered drop-shadows
    const stickerFilter = [
      'drop-shadow(5px 0 0 #FFFFFF)',
      'drop-shadow(-5px 0 0 #FFFFFF)',
      'drop-shadow(0 5px 0 #FFFFFF)',
      'drop-shadow(0 -5px 0 #FFFFFF)',
      `drop-shadow(12px 12px 0 ${shadowColor})`,
    ].join(' ');
    const useCrop = Math.abs(cropScale - 1) > 0.005;
    const skewStr = skewDeg !== 0 ? ` skewX(${skewDeg.toFixed(1)}deg)` : '';

    return (
      <div
        style={{
          position: 'relative',
          width,
          height,
          transformOrigin: anchorBottom ? '50% 100%' : '50% 50%',
          transform: `translate(${shockX.toFixed(2)}px, ${hopY.toFixed(2)}px) rotate(${stepRot.toFixed(2)}deg)${skewStr} scale(${sqX.toFixed(4)}, ${sqY.toFixed(4)})`,
          filter: stickerFilter,
          display: 'flex',
          alignItems: anchorBottom ? 'flex-end' : 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile(assetPath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: anchorBottom ? 'center bottom' : 'center center',
            transformOrigin: cropOrigin,
            transform: useCrop ? `scale(${cropScale.toFixed(3)})` : undefined,
          }}
        />
        {overlay}
      </div>
    );
  }

  // Stylized Pop-Art vector centerpiece fallback before dedicated flat-cel assets are placed
  const floatRot = Math.sin(frame * 0.08) * 4;
  return (
    <div
      style={{
        width,
        height,
        transform: `translateY(${hopY.toFixed(2)}px) rotate(${(rotateDeg + floatRot).toFixed(2)}deg) scale(${sqX.toFixed(4)}, ${sqY.toFixed(4)})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      {fallbackKind === 'whale' && <PopWhaleEmblem size={Math.min(width, height) * 0.78} />}
      {fallbackKind === 'sunburst' && (
        <PopSunburstWheel
          size={Math.min(width, height) * 0.82}
          rotationDeg={interpolate(frame % 240, [0, 240], [0, 360])}
        />
      )}
      {fallbackKind === 'duo' && (
        <>
          <PopWhaleEmblem size={Math.min(width, height) * 0.52} tiltDeg={-8} />
          <PopSunburstWheel
            size={Math.min(width, height) * 0.52}
            rotationDeg={interpolate(frame % 240, [0, 240], [0, -360])}
          />
        </>
      )}
    </div>
  );
};

export function pickTwoFrameAsset(
  primary: string,
  secondary: string,
  availableAssets: Record<string, boolean>,
  beatFlip: number
): string | undefined {
  const hasA = Boolean(availableAssets[primary]);
  const hasB = Boolean(availableAssets[secondary]);
  if (hasA && hasB) return beatFlip % 2 === 0 ? primary : secondary;
  if (hasA) return primary;
  if (hasB) return secondary;
  return undefined;
}

export const PopWordSticker: React.FC<{
  text: string;
  enterFrame: number;
  bg?: string;
  fg?: string;
  fontSize?: number;
  rotateDeg?: number;
  fromX?: number;
  fromY?: number;
  vertical?: boolean;
  fontFamily?: string;
}> = ({
  text,
  enterFrame,
  bg = '#FFFFFF',
  fg = POP_INK,
  fontSize = 84,
  rotateDeg = 0,
  fromX = 0,
  fromY = 60,
  vertical = false,
  fontFamily = POP_SANS,
}) => {
  if (enterFrame < 0) return null;
  const s = popSpring(enterFrame, 0, { damping: 11, stiffness: 280, mass: 0.55 });
  const tx = interpolate(s, [0, 1], [fromX, 0]);
  const ty = interpolate(s, [0, 1], [fromY, 0]);
  const sc = interpolate(s, [0, 1], [0.68, 1]);

  return (
    <div
      style={{
        display: 'inline-block',
        backgroundColor: bg,
        color: fg,
        border: `6px solid ${POP_INK}`,
        borderRadius: 20,
        padding: vertical ? '22px 16px' : '12px 28px',
        boxShadow: `10px 10px 0 ${POP_INK}`,
        fontSize,
        fontWeight: 900,
        fontFamily,
        letterSpacing: 3,
        lineHeight: 1.08,
        whiteSpace: 'nowrap',
        writingMode: vertical ? 'vertical-rl' : undefined,
        textOrientation: vertical ? 'upright' : undefined,
        transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rotateDeg}deg) scale(${sc.toFixed(3)})`,
      }}
    >
      {text}
    </div>
  );
};

export const SceneWipeOverlay: React.FC<{ sf: number; color: string }> = ({ sf, color }) => {
  const p = clamp01(sf / 7);
  const eased = 1 - Math.pow(1 - p, 3);
  const shift = eased * 135;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', zIndex: 30 }}>
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          bottom: '-10%',
          left: '-15%',
          width: '130%',
          transform: `translateX(${shift.toFixed(1)}%) skewX(-14deg)`,
          display: 'flex',
        }}
      >
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ width: 28, backgroundColor: '#FFFFFF' }} />
        <div style={{ width: 16, backgroundColor: POP_INK }} />
      </div>
    </AbsoluteFill>
  );
};

export type PopTransitionKind = 'wipe' | 'iris-heart' | 'flash' | 'fade';

export const PopTransitionOverlay: React.FC<{
  sf: number;
  kind?: PopTransitionKind;
  color?: string;
  durationFrames?: number;
}> = ({ sf, kind = 'wipe', color = POP_BLUE, durationFrames }) => {
  if (kind === 'wipe') {
    const dur = durationFrames ?? 7;
    if (sf >= dur) return null;
    return <SceneWipeOverlay sf={sf} color={color} />;
  }

  if (kind === 'flash') {
    const dur = durationFrames ?? 6;
    if (sf < 0 || sf >= dur) return null;
    const alpha = sf < 2 ? 0.92 : interpolate(sf, [2, dur], [0.85, 0], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill
        style={{
          backgroundColor: `rgba(255, 255, 255, ${alpha.toFixed(3)})`,
          pointerEvents: 'none',
          zIndex: 32,
        }}
      />
    );
  }

  if (kind === 'fade') {
    const dur = durationFrames ?? 14;
    if (sf < 0 || sf >= dur) return null;
    const alpha = 1 - Math.pow(clamp01(sf / dur), 1.4);
    return (
      <AbsoluteFill
        style={{
          backgroundColor: color,
          opacity: Number(alpha.toFixed(3)),
          pointerEvents: 'none',
          zIndex: 32,
        }}
      />
    );
  }

  // iris-heart: center heart/circle ring quickly expands outward revealing new shot
  const dur = durationFrames ?? 12;
  if (sf < 0 || sf >= dur) return null;
  const p = clamp01(sf / dur);
  const eased = 1 - Math.pow(1 - p, 3);
  const holeScale = interpolate(eased, [0, 1], [0.06, 2.4]);
  const borderW = Math.max(8, Math.round((1 - p) * 260));
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', zIndex: 32 }}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          width: 1100,
          height: 1100,
          borderRadius: '50%',
          transform: `translate(-50%, -50%) scale(${holeScale.toFixed(3)})`,
          boxShadow: `0 0 0 1400px ${color}`,
          border: `${borderW}px solid #FFFFFF`,
        }}
      />
    </AbsoluteFill>
  );
};

export const PopImpactSfxBadge: React.FC<{
  text?: string;
  enterFrame: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  rotateDeg?: number;
}> = ({
  text = 'ドン!!',
  enterFrame,
  durationFrames = 48,
  fontSize = 86,
  color = POP_GOLD,
  rotateDeg = -8,
}) => {
  if (enterFrame < 0 || enterFrame >= durationFrames) return null;
  const s = popSpring(enterFrame, 0, { damping: 9, stiffness: 360, mass: 0.5 });
  const sc = interpolate(s, [0, 1], [1.5, 1]);
  const fadeStart = Math.max(0, durationFrames - 8);
  const opacity =
    enterFrame >= fadeStart
      ? interpolate(enterFrame, [fadeStart, durationFrames], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <div
      style={{
        display: 'inline-block',
        fontFamily: POP_SANS,
        fontSize,
        fontWeight: 900,
        color,
        WebkitTextStroke: `10px ${POP_INK}`,
        paintOrder: 'stroke fill',
        filter: `drop-shadow(8px 8px 0 ${POP_INK})`,
        transform: `rotate(${rotateDeg}deg) scale(${sc.toFixed(3)})`,
        opacity,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      {text}
    </div>
  );
};

export const MiniCrabMascot: React.FC<{
  size?: number;
  frame: number;
  pose?: 'peek' | 'steal' | 'cheer' | 'sign' | 'freeze';
  signText?: string;
  holdingHeart?: boolean;
  flipX?: boolean;
  enterFrame?: number;
  sweat?: boolean;
  alertMark?: boolean;
}> = ({
  size = 120,
  frame,
  pose = 'peek',
  signText,
  holdingHeart = false,
  flipX = false,
  enterFrame,
  sweat = false,
  alertMark = false,
}) => {
  if (enterFrame !== undefined && enterFrame < 0) return null;
  const enterSc =
    enterFrame !== undefined
      ? interpolate(
          popSpring(enterFrame, 0, { damping: 9, stiffness: 320, mass: 0.55 }),
          [0, 1],
          [0, 1]
        )
      : 1;

  const isFreeze = pose === 'freeze';
  const bob = isFreeze ? 0 : Math.sin(frame * 0.22) * 4;
  const clawAngle = isFreeze ? 0 : Math.sin(frame * 0.28) * (pose === 'cheer' ? 16 : 9);
  const tilt = isFreeze
    ? 0
    : pose === 'steal'
      ? Math.sin(frame * 0.35) * 6
      : Math.sin(frame * 0.14) * 3;

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        transform: `translateY(${bob.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scaleX(${flipX ? -1 : 1}) scale(${enterSc.toFixed(3)})`,
        transformOrigin: '50% 80%',
        pointerEvents: 'none',
      }}
    >
      {signText && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -Math.round(size * 0.28),
            transform: `translateX(-50%) scaleX(${flipX ? -1 : 1}) rotate(-4deg)`,
            backgroundColor: '#FFFFFF',
            color: POP_INK,
            border: `4px solid ${POP_INK}`,
            borderRadius: 10,
            padding: '2px 12px',
            boxShadow: `4px 4px 0 ${POP_INK}`,
            fontFamily: POP_SANS,
            fontSize: Math.max(22, Math.round(size * 0.21)),
            fontWeight: 900,
            whiteSpace: 'nowrap',
            zIndex: 3,
          }}
        >
          {signText}
        </div>
      )}
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
        {alertMark && (
          <g transform={`scale(${flipX ? -1 : 1}, 1)`} style={{ transformOrigin: '60px 10px' }}>
            <text
              x="60"
              y="18"
              textAnchor="middle"
              fontFamily={POP_SANS}
              fontSize="30"
              fontWeight="900"
              fill={POP_RED}
              stroke={POP_INK}
              strokeWidth="6"
              paintOrder="stroke fill"
            >
              !
            </text>
          </g>
        )}
        {sweat && (
          <g>
            <path
              d="M96 18 C101 25 103 31 99 34 C95 37 91 33 92 27 Z"
              fill={POP_CYAN}
              stroke={POP_INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M107 28 C111 33 113 38 110 40 C107 42 103 39 104 34 Z"
              fill={POP_CYAN}
              stroke={POP_INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </g>
        )}
        {/* Left & Right Claws */}
        <g transform={`translate(24, 46) rotate(${(-clawAngle).toFixed(1)})`}>
          <circle cx="-10" cy="-12" r="13" fill={POP_ORANGE} stroke={POP_INK} strokeWidth="5" />
          <path d="M-16,-16 L-10,-8 L-3,-16" fill="#FAF4E8" stroke={POP_INK} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
        <g transform={`translate(96, 46) rotate(${clawAngle.toFixed(1)})`}>
          <circle cx="10" cy="-12" r="13" fill={POP_ORANGE} stroke={POP_INK} strokeWidth="5" />
          <path d="M3,-16 L10,-8 L16,-16" fill="#FAF4E8" stroke={POP_INK} strokeWidth="3.5" strokeLinejoin="round" />
          {holdingHeart && (
            <path
              d="M10 -22 C6 -27 0 -27 0 -21 C0 -16 10 -10 10 -10 C10 -10 20 -16 20 -21 C20 -27 14 -27 10 -22 Z"
              fill={POP_RED}
              stroke={POP_INK}
              strokeWidth="3.5"
            />
          )}
        </g>
        {/* Little Legs */}
        <path
          d="M28,74 L14,88 M34,82 L22,96 M92,74 L106,88 M86,82 L98,96"
          stroke={POP_INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Body */}
        <ellipse cx="60" cy="68" rx="34" ry="24" fill={POP_ORANGE} stroke={POP_INK} strokeWidth="6" />
        {/* Blush */}
        <ellipse cx="40" cy="70" rx="5.5" ry="3.5" fill="#FF8FA3" opacity="0.85" />
        <ellipse cx="80" cy="70" rx="5.5" ry="3.5" fill="#FF8FA3" opacity="0.85" />
        {/* Eyes */}
        <line x1="46" y1="45" x2="43" y2="34" stroke={POP_INK} strokeWidth="5" strokeLinecap="round" />
        <line x1="74" y1="45" x2="77" y2="34" stroke={POP_INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="43" cy="32" r="7" fill="#FFFFFF" stroke={POP_INK} strokeWidth="4" />
        <circle cx="77" cy="32" r="7" fill="#FFFFFF" stroke={POP_INK} strokeWidth="4" />
        <circle cx="44" cy="32" r="3" fill={POP_INK} />
        <circle cx="76" cy="32" r="3" fill={POP_INK} />
        {/* Smile */}
        <path d="M51,70 Q60,79 69,70" fill="none" stroke={POP_INK} strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};

export const FloatingRomanceParticles: React.FC<{
  sf: number;
  count?: number;
}> = ({ sf, count = 24 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
    {Array.from({ length: count }, (_, idx) => {
      const xBase = ((idx * 173 + 97) % 1840) + 40;
      const speedY = 0.9 + (idx % 4) * 0.35;
      const y = ((1120 - ((sf * speedY + idx * 91) % 1200)) + 1200) % 1200 - 60;
      const x = xBase + Math.sin(sf * 0.04 + idx * 1.1) * 26;
      const rot = (idx * 37 + sf * (idx % 2 === 0 ? 0.7 : -0.7)) % 360;
      const kind = idx % 4; // 0: page, 1: bubble, 2: sparkle, 3: orb
      const color = idx % 2 === 0 ? POP_BLUE : POP_ORANGE;

      return (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
            opacity: kind === 3 ? 0.34 : 0.82,
          }}
        >
          {kind === 0 && (
            <svg width="42" height="50" viewBox="0 0 42 50">
              <rect
                x="4"
                y="4"
                width="34"
                height="42"
                rx="4"
                fill="#FFFFFF"
                stroke={POP_INK}
                strokeWidth="3.5"
              />
              <line x1="11" y1="15" x2="31" y2="15" stroke={color} strokeWidth="3" strokeLinecap="round" />
              <line x1="11" y1="24" x2="27" y2="24" stroke={POP_INK} strokeWidth="2.5" strokeLinecap="round" />
              <line x1="11" y1="33" x2="29" y2="33" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          )}
          {kind === 1 && (
            <div
              style={{
                width: 28 + (idx % 3) * 10,
                height: 28 + (idx % 3) * 10,
                borderRadius: '50%',
                border: `3.5px solid ${idx % 2 === 0 ? POP_CYAN : POP_GOLD}`,
                backgroundColor: idx % 2 === 0 ? 'rgba(76, 201, 240, 0.22)' : 'rgba(255, 183, 3, 0.2)',
              }}
            />
          )}
          {kind === 2 && (
            <svg width="32" height="32" viewBox="0 0 32 32">
              <path
                d="M16 2 L19.5 12.5 L30 16 L19.5 19.5 L16 30 L12.5 19.5 L2 16 L12.5 12.5 Z"
                fill={idx % 3 === 0 ? POP_GOLD : color}
                stroke={POP_INK}
                strokeWidth="2.5"
              />
            </svg>
          )}
          {kind === 3 && (
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: color,
              }}
            />
          )}
        </div>
      );
    })}
  </AbsoluteFill>
);

export const StaggeredRenaiNouTitle: React.FC<{
  absFrame: number;
  charStartSecs: readonly [number, number, number];
  suffix?: string;
  fontSize?: number;
  colors?: readonly [string, string, string];
  beatImpulse?: number;
}> = ({
  absFrame,
  charStartSecs,
  suffix = '',
  fontSize = 192,
  colors = [POP_BLUE, POP_RED, POP_ORANGE],
  beatImpulse = 0,
}) => {
  const chars = ['恋', '愛', `脳${suffix}`] as const;
  const tilts = [-4, 2, -3] as const;
  const globalScale = 1 + 0.035 * beatImpulse;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 14,
        fontSize,
        fontWeight: 900,
        fontFamily: POP_SERIF,
        lineHeight: 1.0,
        WebkitTextStroke: `16px ${POP_INK}`,
        paintOrder: 'stroke fill',
        filter: `drop-shadow(14px 14px 0 ${POP_INK})`,
        transform: `scale(${globalScale.toFixed(3)})`,
      }}
    >
      {chars.map((ch, idx) => {
        const localF = absFrame - secToFrame(charStartSecs[idx]);
        if (localF < 0) return null;
        const s = popSpring(localF, 0, { damping: 9, stiffness: 320, mass: 0.55 });
        const sc = interpolate(s, [0, 1], [1.68, 1]);
        const ty = interpolate(s, [0, 1], [-54, 0]);
        return (
          <span
            key={ch}
            style={{
              color: colors[idx],
              display: 'inline-block',
              transform: `translateY(${ty.toFixed(1)}px) rotate(${tilts[idx]}deg) scale(${sc.toFixed(3)})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const PopPaperGrainOverlay: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill
    style={{
      backgroundImage: POP_GRAIN_URI,
      backgroundRepeat: 'repeat',
      backgroundSize: '96px 96px',
      backgroundPosition: `${(Math.floor(frame / 5) * 13) % 96}px ${(Math.floor(frame / 5) * 9) % 96}px`,
      mixBlendMode: 'multiply',
      opacity: 0.24,
      pointerEvents: 'none',
      zIndex: 50,
    }}
  />
);

export const PunTranslateCard: React.FC<{
  variant: 'bar' | 'card' | 'loop';
  timeSec: number;
  absFrame: number;
}> = ({ variant, timeSec, absFrame }) => {
  if (variant === 'bar') {
    const step = timeSec >= 68.93 ? 2 : timeSec >= 68.66 ? 1 : 0;
    const isStamped = timeSec >= 69.22;
    const stampS = isStamped
      ? popSpring(absFrame - secToFrame(69.22), 0, { damping: 10, stiffness: 320, mass: 0.5 })
      : 0;

    return (
      <div
        style={{
          width: 780,
          backgroundColor: '#FFFFFF',
          border: `5px solid ${POP_INK}`,
          borderRadius: 18,
          boxShadow: `10px 10px 0 ${POP_INK}`,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: POP_BLUE,
            color: '#FFFFFF',
            padding: '5px 16px',
            borderBottom: `4px solid ${POP_INK}`,
            fontFamily: POP_DISPLAY,
            fontSize: 18,
            letterSpacing: 2,
          }}
        >
          <span>QUICK TRANSLATE // 逐字</span>
          <span style={{ color: POP_GOLD }}>JP → EN</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 18px',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                padding: '4px 12px',
                borderRadius: 10,
                border: `3px solid ${POP_INK}`,
                backgroundColor: step >= 0 ? '#E8F1FF' : '#F4F4F6',
                fontFamily: POP_SANS,
                fontSize: 22,
                fontWeight: 900,
                color: POP_INK,
              }}
            >
              アイ → <span style={{ color: POP_BLUE }}>I</span>
            </div>
            <div
              style={{
                padding: '4px 14px',
                borderRadius: 10,
                border: `3px solid ${POP_INK}`,
                backgroundColor: step >= 1 ? '#FFE9EE' : '#F4F4F6',
                opacity: step >= 1 ? 1 : 0.35,
                fontFamily: POP_SANS,
                fontSize: 24,
                fontWeight: 900,
                color: POP_INK,
                transform: step === 1 ? 'scale(1.06)' : undefined,
              }}
            >
              脳 → <span style={{ color: POP_RED, fontSize: 28 }}>know</span>
            </div>
            <div
              style={{
                padding: '4px 12px',
                borderRadius: 10,
                border: `3px solid ${POP_INK}`,
                backgroundColor: step >= 2 ? '#FFF4D6' : '#F4F4F6',
                opacity: step >= 2 ? 1 : 0.35,
                fontFamily: POP_SANS,
                fontSize: 22,
                fontWeight: 900,
                color: POP_INK,
              }}
            >
              ユー → <span style={{ color: POP_ORANGE }}>you</span>
            </div>
          </div>
          {isStamped && (
            <div
              style={{
                backgroundColor: POP_RED,
                color: '#FFFFFF',
                border: `4px solid ${POP_INK}`,
                borderRadius: 12,
                padding: '4px 14px',
                fontFamily: POP_SANS,
                fontSize: 24,
                fontWeight: 900,
                transform: `rotate(-4deg) scale(${interpolate(stampS, [0, 1], [1.45, 1]).toFixed(3)})`,
                whiteSpace: 'nowrap',
              }}
            >
              我懂你。
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    const enterS = popSpring(absFrame - secToFrame(143.2), 0, { damping: 12, stiffness: 280 });
    const flipProgress = clamp01((timeSec - 144.35) / 0.12);
    const scaleX =
      timeSec < 144.35
        ? 1
        : flipProgress < 0.5
          ? interpolate(flipProgress, [0, 0.5], [1, 0.05])
          : interpolate(flipProgress, [0.5, 1], [0.05, 1]);
    const isBack = timeSec >= 144.35 && flipProgress >= 0.5;
    const qBounce =
      timeSec >= 144.05
        ? interpolate(
            popSpring(absFrame - secToFrame(144.05), 0, { damping: 8, stiffness: 360, mass: 0.45 }),
            [0, 1],
            [1.45, 1]
          )
        : 0;

    return (
      <div
        style={{
          width: 680,
          backgroundColor: isBack ? POP_RED : '#FFFFFF',
          border: `5px solid ${POP_INK}`,
          borderRadius: 20,
          boxShadow: `10px 10px 0 ${POP_INK}`,
          overflow: 'hidden',
          transform: `scale(${interpolate(enterS, [0, 1], [0.86, 1]).toFixed(3)}) scaleX(${scaleX.toFixed(3)})`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: isBack ? POP_INK : POP_BLUE,
            color: '#FFFFFF',
            padding: '6px 18px',
            borderBottom: `4px solid ${POP_INK}`,
            fontFamily: POP_DISPLAY,
            fontSize: 20,
            letterSpacing: 2,
          }}
        >
          <span>{isBack ? 'QUICK TRANSLATE // 反问' : 'QUICK TRANSLATE // 逐字'}</span>
          <span style={{ color: POP_GOLD }}>{isBack ? 'YOU KNOW ME?' : 'JP → EN'}</span>
        </div>

        {!isBack ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              padding: '16px 20px',
            }}
          >
            <div
              style={{
                padding: '6px 14px',
                borderRadius: 12,
                border: `4px solid ${POP_INK}`,
                backgroundColor: '#E8F1FF',
                fontFamily: POP_SANS,
                fontSize: 26,
                fontWeight: 900,
                color: POP_INK,
              }}
            >
              ユー → <span style={{ color: POP_BLUE }}>you</span>
            </div>
            {timeSec >= 143.66 && (
              <div
                style={{
                  padding: '6px 16px',
                  borderRadius: 12,
                  border: `4px solid ${POP_INK}`,
                  backgroundColor: '#FFE8EE',
                  fontFamily: POP_SANS,
                  fontSize: 28,
                  fontWeight: 900,
                  color: POP_INK,
                }}
              >
                悩 → <span style={{ color: POP_RED, fontSize: 36 }}>know</span>
              </div>
            )}
            {timeSec >= 144.05 && (
              <div
                style={{
                  padding: '6px 14px',
                  borderRadius: 12,
                  border: `4px solid ${POP_INK}`,
                  backgroundColor: '#FFF5D6',
                  fontFamily: POP_SANS,
                  fontSize: 26,
                  fontWeight: 900,
                  color: POP_INK,
                  transform: `scale(${qBounce.toFixed(3)})`,
                }}
              >
                ミー？ → <span style={{ color: POP_ORANGE }}>me?</span>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              padding: '14px 24px',
            }}
          >
            <span
              style={{
                fontFamily: POP_SERIF,
                fontSize: 52,
                fontWeight: 900,
                color: '#FFFFFF',
                WebkitTextStroke: `4px ${POP_INK}`,
                paintOrder: 'stroke fill',
              }}
            >
              你懂我？
            </span>
            <span
              style={{
                backgroundColor: POP_GOLD,
                color: POP_INK,
                border: `4px solid ${POP_INK}`,
                borderRadius: 12,
                padding: '4px 14px',
                fontFamily: POP_DISPLAY,
                fontSize: 22,
                letterSpacing: 1.5,
                transform: 'rotate(-3deg)',
              }}
            >
              CLAUDE REVERSAL!
            </span>
          </div>
        )}
      </div>
    );
  }

  // variant === 'loop' (K3 @ 155.88s - 156.98s)
  const flipP = clamp01((timeSec - 156.53) / 0.085);
  const scaleX =
    timeSec < 156.53
      ? 1
      : flipP < 0.5
        ? interpolate(flipP, [0, 0.5], [1, 0.05])
        : interpolate(flipP, [0.5, 1], [0.05, 1]);
  const isBack = timeSec >= 156.53 && flipP >= 0.5;
  const activeWord = timeSec >= 156.48 ? 2 : timeSec >= 156.24 ? 1 : 0;

  return (
    <div
      style={{
        width: 740,
        backgroundColor: isBack ? POP_GOLD : '#FFFFFF',
        border: `5px solid ${POP_INK}`,
        borderRadius: 18,
        boxShadow: `10px 10px 0 ${POP_INK}`,
        overflow: 'hidden',
        transform: `scaleX(${scaleX.toFixed(3)})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: isBack ? POP_INK : POP_BLUE,
          color: '#FFFFFF',
          padding: '5px 16px',
          borderBottom: `4px solid ${POP_INK}`,
          fontFamily: POP_DISPLAY,
          fontSize: 18,
          letterSpacing: 2,
        }}
      >
        <span>{isBack ? 'CALLBACK // 呼应回环' : 'QUICK TRANSLATE // 逐字'}</span>
        <span style={{ color: POP_GOLD }}>{isBack ? '∞ LOOP' : 'JP → EN'}</span>
      </div>

      {!isBack ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            padding: '12px 20px',
          }}
        >
          {(['I', 'know', 'you'] as const).map((w, idx) => (
            <span
              key={w}
              style={{
                padding: '4px 16px',
                borderRadius: 10,
                border: `3px solid ${POP_INK}`,
                backgroundColor:
                  activeWord >= idx ? (idx === 1 ? '#FFE8EE' : '#E8F1FF') : '#F4F4F6',
                color: activeWord >= idx ? (idx === 1 ? POP_RED : POP_BLUE) : '#9AA0B2',
                fontFamily: POP_DISPLAY,
                fontSize: idx === 1 ? 32 : 28,
                letterSpacing: 1.5,
              }}
            >
              {w}
            </span>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            padding: '10px 20px',
          }}
        >
          <span
            style={{
              backgroundColor: POP_INK,
              color: POP_GOLD,
              borderRadius: 10,
              padding: '4px 16px',
              fontFamily: POP_DISPLAY,
              fontSize: 30,
              letterSpacing: 2,
            }}
          >
            you &amp; me ♥
          </span>
          <span
            style={{
              fontFamily: POP_SANS,
              fontSize: 28,
              fontWeight: 900,
              color: POP_INK,
            }}
          >
            我懂你，你也懂我。
          </span>
        </div>
      )}
    </div>
  );
};
