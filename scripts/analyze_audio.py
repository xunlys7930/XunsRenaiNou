#!/usr/bin/env python3
"""Offline audio feature extraction for the RenaiNou MV project.

Extracts BPM, beat grid, 4/4 downbeat phase, percussive/kick/snare onsets,
song energy sections, and 60fps per-frame frequency-band curves into JSON files.
"""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path
from typing import Any

import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = REPO_ROOT / "public" / "audio" / "恋愛脳 - 七音阿卡莉（原唱完整版）.m4a"
DEFAULT_TIMELINE = REPO_ROOT / "materials" / "lyrics" / "renainou.ja.timeline.json"
DEFAULT_OUT_DIR = REPO_ROOT / "materials" / "analysis"
DEFAULT_CACHE_WAV = REPO_ROOT / ".cache" / "audio" / "renainou_44100_mono.wav"

HOP_LENGTH = 512
N_FFT = 2048
SAMPLE_RATE = 44100


def ensure_decoded_wav(input_audio: Path, wav_path: Path, sample_rate: int = SAMPLE_RATE) -> Path:
    """Decode input audio to mono 16-bit PCM WAV using imageio-ffmpeg if missing or stale."""
    if not input_audio.exists():
        raise FileNotFoundError(f"Input audio not found: {input_audio}")

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    if wav_path.exists() and wav_path.stat().st_mtime >= input_audio.stat().st_mtime:
        return wav_path

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [
        ffmpeg_exe,
        "-y",
        "-i",
        str(input_audio),
        "-ac",
        "1",
        "-ar",
        str(sample_rate),
        "-acodec",
        "pcm_s16le",
        str(wav_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg decode failed ({proc.returncode}):\n{proc.stderr}")
    return wav_path


def normalize_p99(arr: np.ndarray) -> np.ndarray:
    """Normalize a non-negative array to [0.0, 1.0] using its 99th percentile."""
    clean = np.nan_to_num(arr, nan=0.0, posinf=0.0, neginf=0.0)
    if clean.size == 0:
        return clean
    p99 = float(np.percentile(clean, 99))
    if p99 <= 1e-9:
        peak = float(np.max(clean))
        if peak <= 1e-9:
            return np.zeros_like(clean, dtype=np.float64)
        p99 = peak
    return np.clip(clean / p99, 0.0, 1.0)


def sample_at_times(values: np.ndarray, times: np.ndarray, sr: int, hop_length: int) -> np.ndarray:
    """Interpolate frame-rate curve values at arbitrary timestamps in seconds."""
    if values.size == 0 or times.size == 0:
        return np.zeros_like(times, dtype=np.float64)
    frame_times = librosa.frames_to_time(np.arange(len(values)), sr=sr, hop_length=hop_length)
    return np.interp(times, frame_times, values)


def detect_tempo_and_beats(
    y_percussive: np.ndarray,
    onset_env: np.ndarray,
    sr: int,
    hop_length: int,
) -> tuple[float, float, np.ndarray, list[float]]:
    """Estimate tempo and beat timestamps, resolving half-time ambiguities via onset pulse."""
    tempo_fn = getattr(librosa.feature, "tempo", None) or librosa.beat.tempo
    tempo_candidates = tempo_fn(onset_envelope=onset_env, sr=sr, hop_length=hop_length, aggregate=None)
    top_tempos = [round(float(t), 2) for t in np.unique(np.round(tempo_candidates, 1))[:8]]

    raw_tempo, raw_beats = librosa.beat.beat_track(
        onset_envelope=onset_env,
        sr=sr,
        hop_length=hop_length,
        units="time",
    )
    detected_bpm = float(np.atleast_1d(raw_tempo)[0])
    beat_times = np.asarray(raw_beats, dtype=np.float64)

    # Check if double-time gives stronger/consistent beat alignment when detected_bpm < 115
    chosen_bpm = detected_bpm
    if detected_bpm < 115.0:
        double_bpm, double_beats = librosa.beat.beat_track(
            onset_envelope=onset_env,
            sr=sr,
            hop_length=hop_length,
            start_bpm=detected_bpm * 2.0,
            tightness=100,
            units="time",
        )
        double_bpm_val = float(np.atleast_1d(double_bpm)[0])
        double_beats_arr = np.asarray(double_beats, dtype=np.float64)
        if 150.0 <= double_bpm_val <= 220.0 and len(double_beats_arr) > len(beat_times) * 1.6:
            # Verify half-beat midpoint onset energy vs primary beat onset energy
            midpoints = 0.5 * (beat_times[:-1] + beat_times[1:])
            beat_strength = float(np.mean(sample_at_times(onset_env, beat_times, sr, hop_length)))
            mid_strength = float(np.mean(sample_at_times(onset_env, midpoints, sr, hop_length)))
            if mid_strength >= 0.45 * beat_strength:
                chosen_bpm = double_bpm_val
                beat_times = double_beats_arr

    return round(detected_bpm, 2), round(chosen_bpm, 2), beat_times, top_tempos


def estimate_downbeat_phase(
    beat_times: np.ndarray,
    onset_env: np.ndarray,
    bass_env: np.ndarray,
    cues: list[dict[str, Any]],
    sr: int,
    hop_length: int,
) -> int:
    """Score each 4/4 phase (0..3) using percussive strength, bass hit, and lyric phrase anchors."""
    if beat_times.size < 4:
        return 0

    beat_onset = normalize_p99(sample_at_times(onset_env, beat_times, sr, hop_length))
    beat_bass = normalize_p99(sample_at_times(bass_env, beat_times, sr, hop_length))
    anchor_ids = {"jp-001", "jp-018", "jp-030", "jp-048", "jp-052"}
    anchor_times = [float(c["startSec"]) for c in cues if c.get("id") in anchor_ids]

    scores = np.zeros(4, dtype=np.float64)
    for phase in range(4):
        idx = np.arange(phase, len(beat_times), 4)
        if idx.size == 0:
            continue
        perc_score = float(np.mean(beat_onset[idx]))
        bass_score = float(np.mean(beat_bass[idx]))
        anchor_score = 0.0
        if anchor_times:
            phase_times = beat_times[idx]
            dists = [float(np.min(np.abs(phase_times - t))) for t in anchor_times]
            anchor_score = float(np.mean([max(0.0, 1.0 - d / 0.35) for d in dists]))
        scores[phase] = 0.40 * perc_score + 0.35 * bass_score + 0.25 * anchor_score

    return int(np.argmax(scores))


def detect_band_onsets(
    y_signal: np.ndarray,
    sr: int,
    hop_length: int,
    low_hz: float | None = None,
    high_hz: float | None = None,
    min_wait_sec: float = 0.06,
) -> list[dict[str, float]]:
    """Detect onsets on an optional bandpass-filtered signal with normalized strengths."""
    sig = y_signal
    if low_hz is not None and high_hz is not None:
        nyq = sr * 0.5
        lo = max(1e-4, low_hz / nyq)
        hi = min(0.99, high_hz / nyq)
        sos = butter(4, [lo, hi], btype="bandpass", output="sos")
        sig = sosfiltfilt(sos, y_signal).astype(np.float32)

    env = librosa.onset.onset_strength(y=sig, sr=sr, hop_length=hop_length)
    env_norm = normalize_p99(env)
    wait_frames = max(1, int(round(min_wait_sec * sr / hop_length)))
    frames = librosa.onset.onset_detect(
        onset_envelope=env,
        sr=sr,
        hop_length=hop_length,
        backtrack=False,
        units="frames",
        wait=wait_frames,
    )
    times = librosa.frames_to_time(frames, sr=sr, hop_length=hop_length)
    results: list[dict[str, float]] = []
    for f, t in zip(frames, times):
        strength = float(env_norm[min(int(f), len(env_norm) - 1)])
        results.append({"timeSec": round(float(t), 3), "strength": round(strength, 3)})
    return results


def build_sections(
    duration_sec: float,
    rms_norm: np.ndarray,
    sr: int,
    hop_length: int,
    cues: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Build coarse song sections combining lyric instrumental gaps and RMS energy levels."""
    # Identify raw vocal/instrumental intervals from cues
    sorted_cues = sorted(cues, key=lambda c: float(c["startSec"]))
    boundaries: list[tuple[float, float, str]] = []
    cursor = 0.0
    gap_threshold = 3.5

    vocal_start: float | None = None
    vocal_end: float | None = None
    for cue in sorted_cues:
        cs = float(cue["startSec"])
        ce = float(cue["endSec"])
        if vocal_start is None:
            if cs - cursor >= gap_threshold:
                boundaries.append((cursor, cs, "instrumental"))
            vocal_start = cs
            vocal_end = ce
        else:
            assert vocal_end is not None
            if cs - vocal_end >= gap_threshold:
                boundaries.append((vocal_start, vocal_end, "vocal"))
                boundaries.append((vocal_end, cs, "instrumental"))
                vocal_start = cs
                vocal_end = ce
            else:
                vocal_end = max(vocal_end, ce)

    if vocal_start is not None and vocal_end is not None:
        boundaries.append((vocal_start, vocal_end, "vocal"))
        if duration_sec - vocal_end >= gap_threshold:
            boundaries.append((vocal_end, duration_sec, "instrumental"))
    elif duration_sec > 0:
        boundaries.append((0.0, duration_sec, "instrumental"))

    # Further split long vocal blocks (~16s+ chunks) at energy transitions or ~15s windows
    refined: list[tuple[float, float, str]] = []
    frame_times = librosa.frames_to_time(np.arange(len(rms_norm)), sr=sr, hop_length=hop_length)
    for start, end, base_kind in boundaries:
        if base_kind == "instrumental" or (end - start) <= 18.0:
            refined.append((start, end, base_kind))
            continue
        # Split long vocal span near cue boundaries closest to ~14s segments
        seg_cues = [c for c in sorted_cues if float(c["startSec"]) >= start - 0.05 and float(c["endSec"]) <= end + 0.05]
        seg_start = start
        for idx_c, c in enumerate(seg_cues):
            ce = float(c["endSec"])
            next_start = float(seg_cues[idx_c + 1]["startSec"]) if idx_c + 1 < len(seg_cues) else end
            if ce - seg_start >= 13.5 and end - next_start >= 8.0:
                split_t = 0.5 * (ce + next_start)
                refined.append((seg_start, split_t, "vocal"))
                seg_start = split_t
        if end - seg_start > 0.5:
            refined.append((seg_start, end, "vocal"))

    sections: list[dict[str, Any]] = []
    for idx, (start, end, base_kind) in enumerate(refined):
        mask = (frame_times >= start) & (frame_times <= end)
        seg_rms = rms_norm[mask] if np.any(mask) else np.array([0.0])
        avg_e = float(np.mean(seg_rms))
        peak_e = float(np.max(seg_rms))
        if base_kind == "instrumental":
            kind = "instrumental"
        elif avg_e >= 0.52:
            kind = "vocal-high"
        elif avg_e >= 0.34:
            kind = "vocal-mid"
        else:
            kind = "vocal-low"

        sections.append(
            {
                "index": idx,
                "startSec": round(start, 3),
                "endSec": round(end, 3),
                "avgEnergy": round(avg_e, 3),
                "peakEnergy": round(peak_e, 3),
                "kind": kind,
            }
        )
    return sections


def compute_frame_curves(
    y: np.ndarray,
    y_harmonic: np.ndarray,
    y_percussive: np.ndarray,
    onset_env: np.ndarray,
    sr: int,
    duration_sec: float,
    fps: int,
) -> dict[str, Any]:
    """Compute 60fps per-frame energy and 5-band frequency curves normalized to [0.0, 1.0]."""
    stft_mag = np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=HOP_LENGTH))
    power = stft_mag ** 2
    freqs = librosa.fft_frequencies(sr=sr, n_fft=N_FFT)

    band_defs = {
        "subBass": (20.0, 80.0),
        "bass": (80.0, 250.0),
        "lowMid": (250.0, 800.0),
        "vocal": (800.0, 3200.0),
        "high": (3200.0, 12000.0),
    }

    rms_full = librosa.feature.rms(y=y, frame_length=N_FFT, hop_length=HOP_LENGTH)[0]
    rms_harm = librosa.feature.rms(y=y_harmonic, frame_length=N_FFT, hop_length=HOP_LENGTH)[0]
    rms_perc = librosa.feature.rms(y=y_percussive, frame_length=N_FFT, hop_length=HOP_LENGTH)[0]
    centroid = librosa.feature.spectral_centroid(S=stft_mag, sr=sr)[0]

    frame_count = int(round(duration_sec * fps))
    frame_times = np.arange(frame_count, dtype=np.float64) / float(fps)

    def to_fps_norm(curve: np.ndarray) -> list[float]:
        sampled = sample_at_times(curve, frame_times, sr, HOP_LENGTH)
        normed = normalize_p99(sampled)
        return [round(float(v), 3) for v in normed]

    bands_out: dict[str, list[float]] = {}
    for band_name, (f_lo, f_hi) in band_defs.items():
        mask = (freqs >= f_lo) & (freqs < f_hi)
        if np.any(mask):
            band_energy = np.sqrt(np.mean(power[mask, :], axis=0))
        else:
            band_energy = np.zeros(stft_mag.shape[1], dtype=np.float64)
        bands_out[band_name] = to_fps_norm(band_energy)

    return {
        "fps": fps,
        "durationSec": round(duration_sec, 3),
        "frameCount": frame_count,
        "rms": to_fps_norm(rms_full),
        "percussive": to_fps_norm(rms_perc),
        "harmonic": to_fps_norm(rms_harm),
        "onset": to_fps_norm(onset_env),
        "centroid": to_fps_norm(centroid),
        "bands": bands_out,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze audio beats, onsets, sections, and 60fps bands.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Input audio file path")
    parser.add_argument("--timeline", type=Path, default=DEFAULT_TIMELINE, help="Lyrics timeline JSON path")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output directory")
    parser.add_argument("--fps", type=int, default=60, help="Target video FPS for frame curves")
    args = parser.parse_args()

    wav_path = ensure_decoded_wav(args.input, DEFAULT_CACHE_WAV, SAMPLE_RATE)
    y, sr = sf.read(str(wav_path), dtype="float32")
    if y.ndim > 1:
        y = np.mean(y, axis=1)
    duration_sec = float(len(y)) / float(sr)

    cues: list[dict[str, Any]] = []
    if args.timeline.exists():
        timeline_data = json.loads(args.timeline.read_text(encoding="utf-8"))
        cues = timeline_data.get("cues", [])

    print(f"Loaded audio: {args.input.name} ({duration_sec:.2f}s @ {sr} Hz)")
    y_harmonic, y_percussive = librosa.effects.hpss(y, margin=1.5)
    onset_env = librosa.onset.onset_strength(y=y_percussive, sr=sr, hop_length=HOP_LENGTH)
    onset_norm = normalize_p99(onset_env)

    # Compute bass band energy at STFT hop rate for downbeat phase scoring
    stft_mag = np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=HOP_LENGTH))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=N_FFT)
    bass_mask = (freqs >= 30.0) & (freqs <= 160.0)
    bass_env = np.sqrt(np.mean(stft_mag[bass_mask, :] ** 2, axis=0))

    detected_bpm, bpm, beat_times, tempo_candidates = detect_tempo_and_beats(y_percussive, onset_env, sr, HOP_LENGTH)
    downbeat_phase = estimate_downbeat_phase(beat_times, onset_env, bass_env, cues, sr, HOP_LENGTH)

    beat_strengths = normalize_p99(sample_at_times(onset_env, beat_times, sr, HOP_LENGTH))
    beats_list: list[dict[str, Any]] = []
    downbeats_sec: list[float] = []
    for i, (bt, bs) in enumerate(zip(beat_times, beat_strengths)):
        shifted = i - downbeat_phase
        bar = (shifted // 4) + 1 if shifted >= 0 else 0
        beat_in_bar = ((i - downbeat_phase) % 4) + 1
        is_downbeat = beat_in_bar == 1
        t_round = round(float(bt), 3)
        if is_downbeat:
            downbeats_sec.append(t_round)
        beats_list.append(
            {
                "index": i,
                "timeSec": t_round,
                "bar": int(bar),
                "beatInBar": int(beat_in_bar),
                "isDownbeat": bool(is_downbeat),
                "strength": round(float(bs), 3),
            }
        )

    onsets = detect_band_onsets(y_percussive, sr, HOP_LENGTH, min_wait_sec=0.05)
    strong_onsets_sec = [o["timeSec"] for o in onsets if o["strength"] >= 0.45]
    kick_onsets = detect_band_onsets(y_percussive, sr, HOP_LENGTH, low_hz=30.0, high_hz=140.0, min_wait_sec=0.08)
    snare_onsets = detect_band_onsets(y_percussive, sr, HOP_LENGTH, low_hz=200.0, high_hz=3500.0, min_wait_sec=0.07)

    rms_full = librosa.feature.rms(y=y, frame_length=N_FFT, hop_length=HOP_LENGTH)[0]
    rms_norm = normalize_p99(rms_full)
    sections = build_sections(duration_sec, rms_norm, sr, HOP_LENGTH, cues)

    audio_summary = {
        "file": args.input.name,
        "durationSec": round(duration_sec, 3),
        "sampleRate": sr,
        "fps": args.fps,
        "detectedBpm": detected_bpm,
        "bpm": bpm,
        "tempoCandidates": tempo_candidates,
        "downbeatPhase": downbeat_phase,
        "beats": beats_list,
        "downbeatsSec": downbeats_sec,
        "onsets": onsets,
        "strongOnsetsSec": strong_onsets_sec,
        "kickOnsets": kick_onsets,
        "snareOnsets": snare_onsets,
        "sections": sections,
    }

    frames_payload = compute_frame_curves(
        y=y,
        y_harmonic=y_harmonic,
        y_percussive=y_percussive,
        onset_env=onset_norm,
        sr=sr,
        duration_sec=duration_sec,
        fps=args.fps,
    )

    args.out_dir.mkdir(parents=True, exist_ok=True)
    audio_json_path = args.out_dir / "renainou.audio.json"
    frames_json_path = args.out_dir / f"renainou.frames.{args.fps}fps.json"

    audio_json_path.write_text(json.dumps(audio_summary, ensure_ascii=False, indent=2), encoding="utf-8")
    frames_json_path.write_text(
        json.dumps(frames_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    print(
        f"Wrote {audio_json_path} and {frames_json_path} | "
        f"bpm={bpm} (detected={detected_bpm}), beats={len(beats_list)}, "
        f"downbeats={len(downbeats_sec)}, kicks={len(kick_onsets)}, "
        f"snares={len(snare_onsets)}, frames={frames_payload['frameCount']}"
    )


if __name__ == "__main__":
    main()
