import type React from 'react';
import { clamp01, findDisplayCue } from '../lib/timeline.ts';
import type { LyricCue } from '../types/mv.ts';

interface ZhSubtitleBarProps {
  timeSec: number;
  cues: LyricCue[];
  zhTranslations: Record<string, string>;
  visible?: boolean;
}

export const ZhSubtitleBar: React.FC<ZhSubtitleBarProps> = ({
  timeSec,
  cues,
  zhTranslations,
  visible = true,
}) => {
  if (!visible) return null;
  const match = findDisplayCue(timeSec, cues);
  if (!match) return null;

  const { cue, effectiveStartSec } = match;
  const text = zhTranslations[cue.id];
  if (!text) return null;

  const dt = Math.max(0, timeSec - effectiveStartSec);
  const opacity = clamp01(dt / 0.07);
  const enterP = clamp01(dt / 0.12);
  const easedEnter = 1 - Math.pow(1 - enterP, 3);
  const popScale = 0.92 + 0.08 * easedEnter;
  const popY = (1 - easedEnter) * 6;
  const textColor = cue.role === 'response' ? '#FFD166' : '#FFFFFF';

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 26,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(20, 23, 36, 0.88)',
          border: '3px solid #141724',
          borderRadius: 999,
          padding: '7px 30px',
          boxShadow: '4px 4px 0 rgba(20, 23, 36, 0.38)',
          fontSize: 34,
          fontWeight: 800,
          fontFamily: "'Noto Sans SC Black', 'Microsoft YaHei', sans-serif",
          letterSpacing: 1.5,
          lineHeight: 1.25,
          color: textColor,
          WebkitTextStroke: '3px #141724',
          paintOrder: 'stroke fill',
          whiteSpace: 'nowrap',
          transform: `translateY(${popY.toFixed(1)}px) scale(${popScale.toFixed(3)})`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
