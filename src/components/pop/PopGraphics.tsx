import type React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { clamp01, sampleFrameBand } from '../../lib/timeline.ts';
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
}) => {
  const hasPng = Boolean(assetPath && availableAssets[assetPath]);
  const sqX = scale * (1 + 0.025 * beatImpulse);
  const sqY = scale * (1 - 0.02 * beatImpulse);
  const hopY = (anchorBottom ? -10 : -14) * beatImpulse;
  const stepRot = rotateDeg + (Math.floor(frame / 15) % 2 === 0 ? -1.4 : 1.4);

  if (hasPng && assetPath) {
    // Crisp white sticker border + hard comic block shadow via layered drop-shadows
    const stickerFilter = [
      'drop-shadow(5px 0 0 #FFFFFF)',
      'drop-shadow(-5px 0 0 #FFFFFF)',
      'drop-shadow(0 5px 0 #FFFFFF)',
      'drop-shadow(0 -5px 0 #FFFFFF)',
      `drop-shadow(12px 12px 0 ${shadowColor})`,
    ].join(' ');

    return (
      <div
        style={{
          width,
          height,
          transformOrigin: anchorBottom ? '50% 100%' : '50% 50%',
          transform: `translateY(${hopY.toFixed(2)}px) rotate(${stepRot.toFixed(2)}deg) scale(${sqX.toFixed(4)}, ${sqY.toFixed(4)})`,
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
          }}
        />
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
