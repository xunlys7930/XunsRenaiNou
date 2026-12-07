import type React from 'react';
import { AbsoluteFill } from 'remotion';
import { findActiveCue } from '../lib/timeline.ts';
import { PALETTE } from '../theme/palette.ts';
import type { LyricCue } from '../types/mv.ts';

interface KineticLyricsProps {
  timeSec: number;
  cues: LyricCue[];
  beatImpulse?: number;
}

type LyricLayoutMode =
  | 'call-left'
  | 'response-right'
  | 'vertical-left'
  | 'vertical-right'
  | 'chorus-kinetic'
  | 'cinematic-bottom';

/**
 * Lock typography layout strictly per-cue (never from active ShotSpec) so a subtitle
 * entry never jumps position if shots cut mid-lyric.
 */
function resolveCueLayout(cue: LyricCue, cueIndex: number): LyricLayoutMode {
  if (cue.role === 'call') return 'call-left';
  if (cue.role === 'response') return 'response-right';

  const t = cue.startSec;
  const isNarrativeVerse =
    (t >= 18.87 && t < 54.24) || (t >= 94.7 && t < 117.06);
  if (isNarrativeVerse && cueIndex % 2 === 1) {
    return ((cueIndex >> 1) % 2) === 0 ? 'vertical-left' : 'vertical-right';
  }

  const isChorusEnergy =
    (t >= 57.33 && t < 82.08) ||
    (t >= 121.75 && t < 132.62) ||
    (t >= 151.05 && t < 166.33);
  if (isChorusEnergy) {
    return 'chorus-kinetic';
  }

  return 'cinematic-bottom';
}

export const KineticLyrics: React.FC<KineticLyricsProps> = ({
  timeSec,
  cues,
  beatImpulse = 0,
}) => {
  const cue = findActiveCue(timeSec, cues);
  if (!cue) return null;

  const cueIndex = cues.indexOf(cue);
  const layout = resolveCueLayout(cue, Math.max(0, cueIndex));
  const strokeColor = PALETTE.inkDark;
  const isResponse = layout === 'response-right';
  const isVertical = layout === 'vertical-left' || layout === 'vertical-right';
  const isChorus = layout === 'chorus-kinetic';

  const activeColor = isResponse
    ? PALETTE.claudeAmber
    : isVertical && layout === 'vertical-right'
      ? PALETTE.claudeOrange
      : PALETTE.fishCyan;

  const renderWords = () =>
    cue.words.map((word, idx) => {
      const dur = Math.max(0.01, word.endSec - word.startSec);
      const isPast = timeSec >= word.endSec;
      const isActive = timeSec >= word.startSec && timeSec < word.endSec;
      const progress = isPast ? 1 : isActive ? (timeSec - word.startSec) / dur : 0;
      const wave = isActive ? Math.sin(progress * Math.PI) : 0;

      const liftY = isVertical ? 0 : (isChorus ? -7 : -4) * wave;
      const shiftX = isVertical ? -4 * wave : 0;
      const wordScale = isChorus && isActive ? 1 + 0.12 * wave : 1;

      return (
        <span
          key={`${cue.id}-w-${idx}`}
          style={{
            display: 'inline-block',
            whiteSpace: 'pre',
            color: isPast || isActive ? activeColor : '#FFFFFF',
            opacity: isPast || isActive ? 1 : 0.9,
            transform: `translate(${shiftX.toFixed(2)}px, ${liftY.toFixed(2)}px) scale(${wordScale.toFixed(3)})`,
          }}
        >
          {word.text}
        </span>
      );
    });

  if (isVertical) {
    const sideStyle = layout === 'vertical-left' ? { left: 64 } : { right: 64 };
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: 90,
            ...sideStyle,
            maxHeight: 820,
            writingMode: 'vertical-rl',
            textOrientation: 'upright',
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.4,
            letterSpacing: 3,
            fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Microsoft YaHei UI", sans-serif',
            WebkitTextStroke: `7px ${strokeColor}`,
            paintOrder: 'stroke fill',
            filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.32))',
          }}
        >
          {renderWords()}
        </div>
      </AbsoluteFill>
    );
  }

  if (layout === 'call-left' || layout === 'response-right') {
    const isCall = layout === 'call-left';
    const scaleBoost = isResponse ? 1 + 0.045 * beatImpulse : 1;
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            bottom: isCall ? 138 : 70,
            ...(isCall ? { left: 88 } : { right: 88 }),
            transform: isResponse
              ? `rotate(-3deg) scale(${scaleBoost.toFixed(3)})`
              : undefined,
            backgroundColor: isResponse ? 'rgba(255, 245, 236, 0.92)' : undefined,
            border: isResponse ? `4px solid ${PALETTE.claudeOrange}` : undefined,
            borderRadius: isResponse ? 20 : undefined,
            padding: isResponse ? '8px 26px' : undefined,
            boxShadow: isResponse ? `6px 6px 0 ${PALETTE.inkDark}` : undefined,
            fontSize: isResponse ? 44 : 48,
            fontWeight: 900,
            lineHeight: 1.32,
            letterSpacing: 1.5,
            fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Microsoft YaHei UI", sans-serif',
            WebkitTextStroke: `8px ${strokeColor}`,
            paintOrder: 'stroke fill',
            filter: isResponse ? undefined : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.35))',
          }}
        >
          {renderWords()}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          bottom: isChorus ? 72 : 68,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          transform: isChorus ? 'rotate(-1.8deg)' : undefined,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            fontSize: isChorus ? 54 : 48,
            fontWeight: 900,
            lineHeight: 1.32,
            letterSpacing: isChorus ? 2.5 : 1.5,
            fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Microsoft YaHei UI", sans-serif',
            WebkitTextStroke: `8px ${strokeColor}`,
            paintOrder: 'stroke fill',
            filter: isChorus
              ? `drop-shadow(4px 4px 0 ${PALETTE.fishBlue}) drop-shadow(-3px -2px 0 ${PALETTE.claudeOrange})`
              : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.35))',
          }}
        >
          {renderWords()}
        </div>
      </div>
    </AbsoluteFill>
  );
};
