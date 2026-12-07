import type React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { PALETTE } from '../../theme/palette.ts';
import type { ShotSpec } from '../../types/mv.ts';

interface ComicOverlaysProps {
  shot: ShotSpec;
  frame: number;
  localFrame: number;
  beatImpulse: number;
}

const Bubble: React.FC<{
  text: string;
  x: string;
  y: string;
  accent?: string;
  scale?: number;
}> = ({ text, x, y, accent = PALETTE.inkDark, scale = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale})`,
      backgroundColor: '#FFFFFF',
      color: accent,
      border: `4px solid ${accent}`,
      borderRadius: 24,
      padding: '14px 28px',
      fontSize: 38,
      fontWeight: 800,
      boxShadow: `6px 6px 0 ${accent}`,
      whiteSpace: 'nowrap',
      fontFamily: '"Microsoft YaHei UI", "Hiragino Sans", sans-serif',
    }}
  >
    {text}
  </div>
);

export const ComicOverlays: React.FC<ComicOverlaysProps> = ({
  shot,
  frame,
  localFrame,
  beatImpulse,
}) => {
  const dur = Math.max(1, shot.endFrame - shot.startFrame);
  const progress = localFrame / dur;

  switch (shot.overlay) {
    case 'none':
      return null;

    case 'title-card': {
      const pop = interpolate(localFrame, [0, 18], [0.9, 1], { extrapolateRight: 'clamp' });
      const fadeBlack = interpolate(localFrame, [dur - 30, dur], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(250, 247, 242, 0.72)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${pop})`,
            }}
          >
            <div
              style={{
                fontSize: 108,
                fontWeight: 900,
                letterSpacing: 6,
                color: PALETTE.inkDark,
                textShadow: `4px 4px 0 ${PALETTE.fishCyan}, -3px -3px 0 ${PALETTE.claudeAmber}`,
              }}
            >
              恋愛脳
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 42,
                fontWeight: 700,
                color: PALETTE.fishBlue,
              }}
            >
              DeepSeek <span style={{ color: PALETTE.inkDark }}>×</span>{' '}
              <span style={{ color: PALETTE.claudeOrange }}>Claude</span>
            </div>
            <div
              style={{
                marginTop: 18,
                fontSize: 26,
                color: PALETTE.inkMuted,
                letterSpacing: 2,
              }}
            >
              关于蓝色大肥鱼和大小姐的日常偏心
            </div>
          </div>
          {fadeBlack > 0.01 && (
            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0C0D12', opacity: fadeBlack }} />
          )}
        </AbsoluteFill>
      );
    }

    case 'bubble-light':
      return <Bubble text="挡光了" x="72%" y="26%" accent={PALETTE.claudeOrange} scale={0.95 + 0.05 * beatImpulse} />;

    case 'onomatopoeia-stare':
      return (
        <div
          style={{
            position: 'absolute',
            right: '14%',
            top: '22%',
            fontSize: 56,
            fontWeight: 900,
            color: PALETTE.fishBlue,
            transform: `rotate(-8deg) translateY(${Math.sin(frame * 0.25) * 6}px)`,
            textShadow: '3px 3px 0 #FFFFFF',
          }}
        >
          盯——
        </div>
      );

    case 'red-alert-stop':
    case 'red-alert-distance': {
      const label = shot.overlay === 'red-alert-stop' ? 'STOP! WARNING' : '安全距离警报！';
      const blink = Math.floor(localFrame / 6) % 2 === 0 ? 1 : 0.45;
      return (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              inset: 20,
              border: `12px solid ${PALETTE.alertRed}`,
              opacity: blink,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 44,
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: PALETTE.alertRed,
              color: '#FFFFFF',
              padding: '8px 34px',
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 3,
            }}
          >
            {label}
          </div>
        </AbsoluteFill>
      );
    }

    case 'token-rice':
      return <Bubble text="Token 消耗中 🍚" x="28%" y="24%" accent={PALETTE.fishBlue} />;

    case 'no-sticker':
      return (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '38%',
            transform: `translate(-50%, -50%) rotate(-10deg) scale(${1 + 0.12 * beatImpulse})`,
            backgroundColor: PALETTE.alertRed,
            color: '#FFFFFF',
            border: '6px solid #FFFFFF',
            borderRadius: 18,
            padding: '10px 36px',
            fontSize: 58,
            fontWeight: 900,
            boxShadow: '0 10px 28px rgba(0,0,0,0.25)',
          }}
        >
          NO!
        </div>
      );

    case 'memo-egg':
      return <Bubble text="这条我记下了 ✍️" x="74%" y="28%" accent={PALETTE.fishBlue} />;

    case 'mime-bubble-stay': {
      // Cue bubble locked cleanly to 01:34.31 drop-out inside interlude-03 (starts at 89.70s)
      const show = frame >= Math.round(94.0 * 60);
      if (!show) return null;
      return <Bubble text="再坐一会儿。" x="66%" y="32%" accent={PALETTE.claudeOrange} scale={1.06} />;
    }

    case 'stamp-100': {
      const showStamp = frame >= Math.round(102.59 * 60);
      if (!showStamp) return null;
      const pop = interpolate(frame - Math.round(102.59 * 60), [0, 8], [1.6, 1.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '44%',
            transform: `translate(-50%, -50%) rotate(-12deg) scale(${pop})`,
            border: `8px solid ${PALETTE.alertRed}`,
            color: PALETTE.alertRed,
            borderRadius: '50%',
            padding: '26px 34px',
            fontSize: 64,
            fontWeight: 900,
            backgroundColor: 'rgba(255,255,255,0.88)',
          }}
        >
          100点!
        </div>
      );
    }

    case 'bubble-mine':
      return <Bubble text="mine!" x="30%" y="28%" accent={PALETTE.fishBlue} scale={1 + 0.1 * beatImpulse} />;

    case 'flash-white-heartbeat': {
      const flashStart = Math.round(56.18 * 60);
      if (frame < flashStart) return null;
      const t = interpolate(frame, [flashStart, shot.endFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return (
        <AbsoluteFill
          style={{
            backgroundColor: '#FFFFFF',
            opacity: Math.sin(t * Math.PI) * 0.92,
            pointerEvents: 'none',
          }}
        />
      );
    }

    case 'climax-pounce-flash': {
      const hitFrame = Math.round(150.28 * 60);
      if (frame < hitFrame || frame > hitFrame + 16) return null;
      const alpha = interpolate(frame, [hitFrame, hitFrame + 16], [0.75, 0], {
        extrapolateRight: 'clamp',
      });
      return <AbsoluteFill style={{ backgroundColor: '#FFF7ED', opacity: alpha, pointerEvents: 'none' }} />;
    }

    case 'outro-endcard': {
      const finFrame = Math.round(184.31 * 60); // 03:04.31 final beat hit
      const fadeOut = interpolate(frame, [Math.round(185.2 * 60), shot.endFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const showFin = frame >= finFrame;
      return (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              right: 84,
              bottom: 120,
              textAlign: 'right',
              color: PALETTE.inkDark,
              opacity: interpolate(progress, [0, 0.12], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 700, color: PALETTE.inkMuted }}>
              Music: 恋愛脳 / ナナヲアカリ (ナユタセイジ)
            </div>
            <div style={{ fontSize: 22, marginTop: 6, color: PALETTE.inkMuted }}>
              DeepSeek × Claude MV Project · Remotion 60fps
            </div>
          </div>

          {showFin && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '46%',
                transform: 'translate(-50%, -50%)',
                fontSize: 78,
                fontWeight: 900,
                color: PALETTE.inkDark,
                textShadow: `3px 3px 0 ${PALETTE.fishCyan}`,
              }}
            >
              Fin. / 🐳×🦀
            </div>
          )}

          {fadeOut > 0.01 && (
            <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.paperWarm, opacity: fadeOut }} />
          )}
        </AbsoluteFill>
      );
    }

    default:
      return null;
  }
};
