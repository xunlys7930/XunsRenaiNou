import type React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  POP_BLUE,
  POP_CREAM,
  POP_GOLD,
  POP_GRAIN_URI,
  POP_INK,
  POP_ORANGE,
  POP_RED,
  POP_SERIF,
} from '../components/pop/PopGraphics.tsx';
import type { RenaiNouProps } from '../types/mv.ts';

const PEN = '"STKaiti","KaiTi","Yu Mincho",serif';

/**
 * Cover concept B — "还没画完的原稿纸".
 * 一张摊在书桌上的手书原稿：铅笔底稿还透在下面，右侧发梢只勾了线没上色，
 * 标题是手写体，旁边有涂改、修正液、胶带和橡皮屑。
 */
export const RenaiNouCoverB: React.FC<RenaiNouProps> = ({ availableAssets }) => {
  const hero = 'assets/pop/pop-c5-confession-embrace-b.png';
  const hasHero = Boolean(availableAssets[hero]);

  const TITLE = [
    { ch: '恋', color: POP_BLUE, rot: -4, dy: 6, dx: -6 },
    { ch: '愛', color: POP_ORANGE, rot: 2, dy: -10, dx: 4 },
    { ch: '脳', color: POP_INK, rot: -2, dy: 2, dx: 0 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#20150F', overflow: 'hidden' }}>
      {/* desk */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(155deg, #4A3628 0%, #2E211A 52%, #1B120E 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(93deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 9px)',
          opacity: 0.6,
        }}
      />

      {/* paper sheet */}
      <div
        style={{
          position: 'absolute',
          left: 188,
          top: 96,
          width: 1544,
          height: 888,
          backgroundColor: POP_CREAM,
          transform: 'rotate(-2.4deg)',
          boxShadow:
            '0 42px 70px rgba(0,0,0,0.55), 0 6px 0 rgba(0,0,0,0.35), inset 0 0 90px rgba(160,140,110,0.20)',
          overflow: 'hidden',
        }}
      >
        {/* marker wash: keeps the MV's blue/orange identity, but as paint not print */}
        <div
          style={{
            position: 'absolute',
            left: -120,
            top: -80,
            width: 720,
            height: 1100,
            background: `radial-gradient(closest-side at 42% 52%, ${POP_BLUE}40, ${POP_BLUE}14 62%, transparent 78%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -160,
            bottom: -120,
            width: 780,
            height: 920,
            background: `radial-gradient(closest-side at 55% 50%, ${POP_ORANGE}3A, ${POP_ORANGE}12 62%, transparent 80%)`,
          }}
        />

        {/* paper grain + pencil smudge */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: POP_GRAIN_URI,
            backgroundSize: '48px 48px',
            opacity: 0.5,
            mixBlendMode: 'multiply',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(60% 50% at 14% 94%, rgba(120,110,95,0.18), transparent 70%), radial-gradient(45% 38% at 92% 4%, rgba(120,110,95,0.14), transparent 72%)',
          }}
        />

        {/* construction lines */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 470,
            height: 2,
            backgroundColor: 'rgba(20,23,36,0.06)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 286,
            width: 2,
            backgroundColor: 'rgba(20,23,36,0.05)',
          }}
        />

        {/* pencil under-drawing (same art, faint sketch ghost) */}
        {hasHero && (
          <div
            style={{
              position: 'absolute',
              left: 700,
              bottom: -12,
              width: 1024,
              height: 754,
              transform: 'translate(26px, -20px) rotate(0.6deg)',
              filter: 'grayscale(1) contrast(2.3) brightness(0.62)',
              mixBlendMode: 'multiply',
              opacity: 0.13,
            }}
          >
            <Img
              src={staticFile(hero)}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        )}

        {/* finished art, except the far-right hair tips still waiting for colour */}
        {hasHero && (
          <div style={{ position: 'absolute', left: 700, bottom: -12, width: 1024, height: 754 }}>
            <div
              style={{
                width: '100%',
                height: '100%',
                clipPath:
                  'polygon(0 0, 86.5% 0, 85.2% 12%, 87.4% 22%, 85.6% 34%, 87% 45%, 85% 57%, 87.2% 68%, 85.4% 80%, 86.8% 90%, 85.6% 100%, 0 100%)',
              }}
            >
              <Img
                src={staticFile(hero)}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
          </div>
        )}

        {/* correction fluid blob over a corner of the skirt */}
        <div
          style={{
            position: 'absolute',
            left: 806,
            bottom: 74,
            width: 104,
            height: 60,
            backgroundColor: '#FDFBF4',
            borderRadius: '46% 54% 58% 42% / 58% 44% 56% 42%',
            transform: 'rotate(-7deg)',
            boxShadow: '0 2px 0 rgba(20,23,36,0.10)',
            opacity: 0.94,
          }}
        />

        {/* hand-written title (double-struck ink) */}
        <div
          style={{
            position: 'absolute',
            left: 78,
            top: 54,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 2,
          }}
        >
          {TITLE.map((t, idx) => (
            <span
              key={t.ch}
              style={{
                position: 'relative',
                fontFamily: PEN,
                fontSize: 258,
                fontWeight: 900,
                lineHeight: 1,
                color: t.color,
                transform: `rotate(${t.rot}deg) translate(${t.dx}px, ${t.dy}px)`,
                textShadow:
                  idx === 2
                    ? `3px 4px 0 ${POP_RED}55`
                    : `3px 3px 0 rgba(20,23,36,0.16), -1px -1px 0 rgba(20,23,36,0.10)`,
              }}
            >
              {t.ch}
            </span>
          ))}
          {/* pencil circle around 脳 only */}
          <div
            style={{
              position: 'absolute',
              right: 6,
              top: 6,
              width: 274,
              height: 274,
              border: '4px solid rgba(20,23,36,0.30)',
              borderRadius: '52% 48% 45% 55% / 50% 56% 44% 50%',
              transform: 'rotate(-8deg)',
            }}
          />
        </div>

        {/* subtitle line under the title */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 300,
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            transform: 'rotate(-1.2deg)',
          }}
        >
          <span
            style={{
              fontFamily: PEN,
              fontSize: 52,
              fontWeight: 900,
              color: POP_INK,
              letterSpacing: 2,
            }}
          >
            DeepSeek × Claude
          </span>
          <span
            style={{
              backgroundColor: POP_INK,
              color: POP_GOLD,
              fontFamily: POP_SERIF,
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 3,
              padding: '6px 18px',
              transform: 'rotate(3deg)',
              whiteSpace: 'nowrap',
            }}
          >
            手书 MV
          </span>
        </div>

        {/* annotation block, bottom-left (grouped so it never touches the faces) */}
        <div style={{ position: 'absolute', left: 92, bottom: 84, transform: 'rotate(-2.4deg)' }}>
          <div
            style={{
              fontFamily: PEN,
              fontSize: 44,
              color: 'rgba(20,23,36,0.55)',
              position: 'relative',
              display: 'inline-block',
            }}
          >
            恋愛NO
            <div
              style={{
                position: 'absolute',
                left: -8,
                top: 24,
                width: 186,
                height: 5,
                backgroundColor: 'rgba(20,23,36,0.45)',
                transform: 'rotate(-6deg)',
              }}
            />
          </div>
          <div
            style={{
              fontFamily: PEN,
              fontSize: 64,
              color: POP_RED,
              marginTop: 2,
              marginLeft: 26,
            }}
          >
            恋愛脳
          </div>
          <div
            style={{
              fontFamily: PEN,
              fontSize: 30,
              color: 'rgba(20,23,36,0.5)',
              marginTop: 10,
              marginLeft: 30,
            }}
          >
            ノウ？ いや、のう。
          </div>
          <div
            style={{
              fontFamily: PEN,
              fontSize: 24,
              color: 'rgba(20,23,36,0.42)',
              marginTop: 14,
              marginLeft: 30,
            }}
          >
            非公式・ファンMV
          </div>
        </div>

        {/* hand-written sheet id & date, top-right corner */}
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 58,
            textAlign: 'right',
            fontFamily: PEN,
            color: 'rgba(20,23,36,0.74)',
            transform: 'rotate(-1.5deg)',
          }}
        >
          <div style={{ fontSize: 42 }}>#01 ／ 恋愛脳</div>
          <div style={{ fontSize: 28, marginTop: 8 }}>2026.12.08 — 未完成</div>

        </div>

        {/* eraser crumbs */}
        {[
          { left: 700, top: 812, w: 14 },
          { left: 728, top: 828, w: 9 },
          { left: 678, top: 838, w: 11 },
          { left: 1196, top: 132, w: 10 },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c.left,
              top: c.top,
              width: c.w,
              height: c.w * 0.62,
              borderRadius: '50%',
              backgroundColor: 'rgba(120,115,105,0.32)',
              transform: `rotate(${i * 37}deg)`,
            }}
          />
        ))}

        {/* hand-drawn heart doodle, tucked above the duo */}
        <div
          style={{
            position: 'absolute',
            left: 1010,
            top: 38,
            width: 66,
            height: 58,
            transform: 'rotate(9deg)',
          }}
        >
          <svg viewBox="0 0 100 90" width="100%" height="100%">
            <path
              d="M50 82 C18 62 6 44 12 30 C18 16 38 14 50 30 C62 14 82 16 88 30 C94 44 82 62 50 82 Z"
              fill="none"
              stroke={POP_RED}
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* tape: top-left corner + bottom-right corner of the paper */}
      <div
        style={{
          position: 'absolute',
          left: 236,
          top: 34,
          width: 260,
          height: 62,
          backgroundColor: 'rgba(246,240,222,0.66)',
          border: '1px solid rgba(255,255,255,0.35)',
          transform: 'rotate(-33deg)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          clipPath:
            'polygon(0 0, 12% 6%, 27% 0, 44% 7%, 62% 0, 79% 6%, 100% 0, 100% 100%, 84% 94%, 66% 100%, 48% 93%, 30% 100%, 14% 94%, 0 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 1664,
          top: 926,
          width: 250,
          height: 60,
          backgroundColor: 'rgba(246,240,222,0.66)',
          border: '1px solid rgba(255,255,255,0.35)',
          transform: 'rotate(-26deg)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          clipPath:
            'polygon(0 0, 12% 6%, 27% 0, 44% 7%, 62% 0, 79% 6%, 100% 0, 100% 100%, 84% 94%, 66% 100%, 48% 93%, 30% 100%, 14% 94%, 0 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
