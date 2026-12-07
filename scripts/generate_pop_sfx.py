"""Generate a subtle (-18 dB peak) Pop-Tegaki SFX track for RenaiNou MV.

The generated WAV (`public/audio/renainou-sfx-subtle.wav`) is isolated in
`.gitignore` and stays disabled by default (`enableSfx: false`) so the original
vocal mix remains untouched unless explicitly toggled on.

Pure instrumental interlude (82.10s - 94.63s) deliberately avoids any vocal-like
or distracting sounds.
"""

from __future__ import annotations

import os
import wave
import numpy as np

SR = 44100
DURATION_SEC = 188.00
N_SAMPLES = int(round(DURATION_SEC * SR))
RNG = np.random.default_rng(20261207)


def add_whoosh(buf: np.ndarray, t_sec: float, dur_sec: float = 0.24, amp: float = 0.085) -> None:
    idx0 = max(0, int(round(t_sec * SR)))
    n = min(int(round(dur_sec * SR)), len(buf) - idx0)
    if n <= 8:
        return
    noise = RNG.standard_normal(n)
    # Soft 1-pole band-like smoothing
    env = np.sin(np.linspace(0, np.pi, n)) ** 1.4
    tone = np.sin(2 * np.pi * np.linspace(380, 920, n) * np.arange(n) / SR) * 0.22
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same") * 0.78 + tone
    sig = smooth * env * amp
    buf[idx0 : idx0 + n, 0] += sig
    buf[idx0 : idx0 + n, 1] += sig * 0.96


def add_stamp_thud(buf: np.ndarray, t_sec: float, amp: float = 0.115) -> None:
    idx0 = max(0, int(round(t_sec * SR)))
    n = min(int(round(0.22 * SR)), len(buf) - idx0)
    if n <= 8:
        return
    t = np.arange(n) / SR
    freq = 135.0 * np.exp(-t * 14.0) + 48.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 18.0)
    click = np.exp(-t * 120.0) * 0.35 * np.sin(2 * np.pi * 880.0 * t)
    sig = (np.sin(phase) * env + click) * amp
    buf[idx0 : idx0 + n, 0] += sig
    buf[idx0 : idx0 + n, 1] += sig


def add_bell_sparkle(buf: np.ndarray, t_sec: float, base_hz: float = 1046.5, amp: float = 0.075) -> None:
    idx0 = max(0, int(round(t_sec * SR)))
    n = min(int(round(0.38 * SR)), len(buf) - idx0)
    if n <= 8:
        return
    t = np.arange(n) / SR
    env = np.exp(-t * 9.5) * (1 - np.exp(-t * 180.0))
    sig = (
        0.65 * np.sin(2 * np.pi * base_hz * t)
        + 0.35 * np.sin(2 * np.pi * base_hz * 1.5 * t)
    ) * env * amp
    buf[idx0 : idx0 + n, 0] += sig
    buf[idx0 : idx0 + n, 1] += sig


def main() -> None:
    buf = np.zeros((N_SAMPLES, 2), dtype=np.float32)

    # Act transitions (skip Act 6 -> Act 7 to keep interlude transition clean)
    for t in [18.85, 37.19, 57.30, 94.63, 121.75, 172.81]:
        add_whoosh(buf, t, dur_sec=0.22, amp=0.078)

    # Sung "恋愛脳" staggered stamps in jp-004 (12.081 / 12.445 / 12.810) + clean Title Card shimmer
    add_stamp_thud(buf, 12.081, amp=0.092)
    add_stamp_thud(buf, 12.445, amp=0.102)
    add_bell_sparkle(buf, 12.810, base_hz=1174.66, amp=0.085)
    add_bell_sparkle(buf, 13.300, base_hz=1318.51, amp=0.072)

    # Chorus 1 & Finale signature hits (恋愛NO! / 恋愛脳!)
    for t in [69.58, 72.50, 162.00, 168.07]:
        add_stamp_thud(buf, t, amp=0.11)
    for t in [74.0, 165.09, 171.44]:
        add_bell_sparkle(buf, t, base_hz=1318.51, amp=0.082)

    # Climax tease "ミー？" & Confession embrace burst
    add_bell_sparkle(buf, 144.05, base_hz=1046.5, amp=0.07)
    add_whoosh(buf, 149.95, dur_sec=0.28, amp=0.085)
    add_bell_sparkle(buf, 150.28, base_hz=1396.91, amp=0.085)

    # Final FIN. stamp
    add_stamp_thud(buf, 184.80, amp=0.12)
    add_bell_sparkle(buf, 184.84, base_hz=1567.98, amp=0.065)

    # Hard-limit peak around -18 dBFS (~0.125)
    peak = float(np.max(np.abs(buf)))
    if peak > 0.125:
        buf *= 0.125 / peak

    pcm = np.clip(buf * 32767.0, -32767, 32767).astype("<i2")
    out_path = os.path.join("public", "audio", "renainou-sfx-subtle.wav")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    db = 20.0 * np.log10(max(1e-6, float(np.max(np.abs(buf)))))
    print(f"Generated {out_path} ({DURATION_SEC:.2f}s, peak={db:.2f} dBFS)")


if __name__ == "__main__":
    main()
