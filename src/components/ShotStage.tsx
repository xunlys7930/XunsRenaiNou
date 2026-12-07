import type React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { PALETTE } from '../theme/palette.ts';
import type { ShotSpec } from '../types/mv.ts';

interface ShotStageProps {
  shot: ShotSpec;
  frame: number;
  localFrame: number;
  beatImpulse: number;
  kickImpulse: number;
  energy: number;
  availableAssets: Record<string, boolean>;
  beatIndex?: number;
  halfBeatIndex?: number;
}

function computeCameraTransform(
  shot: ShotSpec,
  localFrame: number,
  beatImpulse: number,
  kickImpulse: number
): string {
  const dur = Math.max(1, shot.endFrame - shot.startFrame);
  const t = Math.min(1, localFrame / dur);

  // Maintain >= 1.12 base overscan so camera shakes/rotations never expose edges
  let scale = 1.12;
  let tx = 0;
  let ty = 0;
  let rot = 0;

  switch (shot.camera) {
    case 'push-in':
      scale = interpolate(t, [0, 1], [1.12, 1.24]);
      break;
    case 'pull-out':
      scale = interpolate(t, [0, 1], [1.24, 1.12]);
      break;
    case 'pan-left':
      scale = 1.16;
      tx = interpolate(t, [0, 1], [40, -40]);
      break;
    case 'pan-right':
      scale = 1.16;
      tx = interpolate(t, [0, 1], [-40, 40]);
      break;
    case 'sway-4frame': {
      const step = Math.floor(localFrame / 12) % 4;
      const swayAngles = [-1.4, 0, 1.4, 0];
      rot = swayAngles[step];
      scale = 1.15 + 0.02 * beatImpulse;
      break;
    }
    case 'beat-snap':
      scale = 1.13 + 0.04 * beatImpulse;
      break;
    case 'impact-shake': {
      const shake = kickImpulse * 10;
      tx = Math.sin(localFrame * 1.9) * shake;
      ty = Math.cos(localFrame * 2.3) * shake * 0.7;
      scale = 1.15 + 0.04 * kickImpulse;
      break;
    }
    case 'static-breathe':
    case 'split-screen':
    default:
      scale = 1.12 + 0.012 * Math.sin((localFrame / 60) * Math.PI);
      break;
  }

  return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
}

function hashShotId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function wrapFrameStage(content: React.ReactNode, shot: ShotSpec): React.ReactNode {
  if (shot.frameStyle === 'manga-border') {
    const accent = hashShotId(shot.id) % 2 === 0 ? PALETTE.fishBlue : PALETTE.claudeOrange;
    return (
      <AbsoluteFill style={{ backgroundColor: '#FAF7F2', padding: 26 }}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            border: `5px solid ${PALETTE.inkDark}`,
            boxShadow: `10px 10px 0 ${accent}`,
          }}
        >
          {content}
        </div>
      </AbsoluteFill>
    );
  }

  if (shot.frameStyle === 'letterbox') {
    return (
      <AbsoluteFill>
        {content}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 42,
            backgroundColor: '#1A1E33',
            borderBottom: '2px solid rgba(240, 179, 108, 0.45)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 42,
            backgroundColor: '#1A1E33',
            borderTop: '2px solid rgba(240, 179, 108, 0.45)',
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>
    );
  }

  return content;
}

export const ShotStage: React.FC<ShotStageProps> = ({
  shot,
  frame,
  localFrame,
  beatImpulse,
  kickImpulse,
  energy,
  availableAssets,
  beatIndex = 0,
  halfBeatIndex = 0,
}) => {
  const hasVideo = Boolean(shot.videoPath && availableAssets[shot.videoPath]);
  const candidateFrames =
    shot.framePaths && shot.framePaths.length > 0 ? shot.framePaths : [shot.assetPath];
  const readyFrames = candidateFrames.filter((p) => Boolean(availableAssets[p]));
  const hasImage = readyFrames.length > 0;
  const cameraTransform = computeCameraTransform(shot, localFrame, beatImpulse, kickImpulse);

  if (hasVideo && shot.videoPath) {
    return wrapFrameStage(
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <AbsoluteFill style={{ transform: cameraTransform }}>
          <OffthreadVideo
            muted
            src={staticFile(shot.videoPath)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      </AbsoluteFill>,
      shot
    );
  }

  if (hasImage) {
    const dur = Math.max(1, shot.endFrame - shot.startFrame);
    let activeImagePath = readyFrames[0];
    if (readyFrames.length >= 2) {
      let idx = 0;
      switch (shot.frameStepMode) {
        case 'half-beat':
          idx = halfBeatIndex % readyFrames.length;
          break;
        case 'step-12fps':
          idx = Math.floor(localFrame / 5) % readyFrames.length;
          break;
        case 'snap-mid':
          idx = localFrame < dur * 0.45 ? 0 : readyFrames.length - 1;
          break;
        case 'beat':
        default:
          idx = beatIndex % readyFrames.length;
          break;
      }
      activeImagePath = readyFrames[idx];
    }

    const extraTransforms: string[] = [];

    // Smooth pure-2D emblem spin for intro whale tail / sunburst bookmark silhouettes
    if (shot.overlay === 'intro-silhouettes') {
      const dir = shot.id === 'jp-001-b' ? -1 : 1;
      const introRot = dir * interpolate(localFrame, [0, dur], [0, 32], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      extraTransforms.push(`rotate(${introRot.toFixed(2)}deg)`);
    }

    // Subtle 8fps stepped paper boil on hand-drawn sketch shots (safe inside 1.12x overscan)
    if (shot.tegakiType === 'sketch-lineart') {
      const step8 = Math.floor(frame / 7);
      const boilX = [-1.1, 0.8, -0.4, 1.2, -0.9, 0.5][step8 % 6];
      const boilY = [0.7, -1.0, 1.1, -0.5, 0.8, -0.9][step8 % 6];
      const boilRot = [-0.18, 0.21, -0.11, 0.19, -0.14, 0.09][step8 % 6];
      extraTransforms.push(`translate(${boilX}px, ${boilY}px) rotate(${boilRot}deg)`);
    }

    // Elastic punch pop right when snap-mid flips from setup Frame 1 to punchline Frame 2
    if (shot.frameStepMode === 'snap-mid') {
      const snapFrame = Math.floor(dur * 0.45);
      if (localFrame >= snapFrame && localFrame < snapFrame + 8) {
        const punchScale = interpolate(localFrame - snapFrame, [0, 8], [1.06, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        extraTransforms.push(`scale(${punchScale.toFixed(4)})`);
      }
    }

    const isTransparent = Boolean(shot.transparentLayer);
    if (isTransparent) {
      const hopY = -10 * beatImpulse;
      const sqX = 1 + 0.018 * beatImpulse;
      const sqY = 1 - 0.014 * beatImpulse;
      extraTransforms.push(
        `translateY(${hopY.toFixed(2)}px) scale(${sqX.toFixed(4)}, ${sqY.toFixed(4)})`
      );
    }

    const combinedTransform =
      extraTransforms.length > 0
        ? `${cameraTransform} ${extraTransforms.join(' ')}`
        : cameraTransform;

    const stageContent = (
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          mixBlendMode: shot.blendMode === 'multiply' ? 'multiply' : 'normal',
        }}
      >
        <AbsoluteFill style={{ transform: combinedTransform }}>
          <Img
            src={staticFile(activeImagePath)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: isTransparent ? 'contain' : 'cover',
              filter: isTransparent
                ? 'drop-shadow(0 6px 0 rgba(46, 52, 95, 0.14))'
                : undefined,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    );

    return wrapFrameStage(stageContent, shot);
  }

  // Fallback Dual-Tone Animatic Storyboard Card (zero private assets required)
  const accentLeft = PALETTE.fishBlue;
  const accentRight = PALETTE.claudeOrange;
  const beatRingScale = 1 + 0.16 * beatImpulse;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 72,
      }}
    >
      <div
        style={{
          width: '86%',
          maxWidth: 1460,
          borderRadius: 28,
          backgroundColor: 'rgba(255, 255, 255, 0.86)',
          border: `4px solid ${PALETTE.inkDark}`,
          boxShadow: `12px 12px 0 ${shot.isOmniSlot ? PALETTE.duskViolet : PALETTE.inkDark}`,
          padding: '44px 54px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          transform: `scale(${(1 + 0.015 * beatImpulse).toFixed(4)})`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span
              style={{
                backgroundColor: accentLeft,
                color: '#FFFFFF',
                padding: '6px 16px',
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              {shot.id}
            </span>
            <span
              style={{
                backgroundColor: accentRight,
                color: '#FFFFFF',
                padding: '6px 16px',
                borderRadius: 999,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {shot.act}
            </span>
            {shot.isOmniSlot && (
              <span
                style={{
                  backgroundColor: PALETTE.duskViolet,
                  color: '#FFFFFF',
                  padding: '6px 16px',
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                GEMINI OMNI SLOT
              </span>
            )}
          </div>
          <div style={{ fontSize: 20, color: PALETTE.inkMuted, fontFamily: 'monospace' }}>
            frame {frame} · {shot.camera} · shader:{shot.shader}
          </div>
        </div>

        <div style={{ fontSize: 48, fontWeight: 900, color: PALETTE.inkDark }}>{shot.title}</div>
        <div style={{ fontSize: 30, lineHeight: 1.5, color: PALETTE.inkMuted }}>{shot.actionNote}</div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 12 }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: accentLeft,
              transform: `scale(${beatRingScale.toFixed(3)})`,
            }}
          />
          <div
            style={{
              flex: 1,
              height: 12,
              backgroundColor: '#E6E2DC',
              borderRadius: 999,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.round(energy * 100)}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${accentLeft}, ${accentRight})`,
              }}
            />
          </div>
          <div style={{ fontSize: 18, color: PALETTE.inkMuted }}>
            待放入原画：{shot.assetPath}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
