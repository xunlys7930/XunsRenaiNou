import type React from 'react';
import { clamp01, findActiveCue } from '../lib/timeline.ts';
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
  const cue = findActiveCue(timeSec, cues);
  if (!cue) return null;

  const text = zhTranslations[cue.id];
  if (!text) return null;

  const opacity = clamp01((timeSec - cue.startSec) / 0.08);
  const textColor = cue.role === 'response' ? '#FFB703' : '#FFFFFF';

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 16,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(20, 23, 36, 0.86)',
          border: '3px solid #141724',
          borderRadius: 999,
          padding: '6px 28px',
          boxShadow: '4px 4px 0 rgba(20, 23, 36, 0.35)',
          fontSize: 28,
          fontWeight: 800,
          fontFamily: "'Noto Sans SC Black', 'Microsoft YaHei', sans-serif",
          letterSpacing: 1.5,
          lineHeight: 1.25,
          color: textColor,
          WebkitTextStroke: '3px #141724',
          paintOrder: 'stroke fill',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};
