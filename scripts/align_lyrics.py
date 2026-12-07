#!/usr/bin/env python3
"""Stereo center-vocal isolation and DP forced lyric alignment for RenaiNou.

Uses Mid-Side center-pan vocal extraction, HPSS harmonic isolation, vocal-band
filtering (250-3500 Hz), and dynamic-programming boundary alignment anchored to
verified phrase cues in materials/lyrics/renainou.ja.timeline.json.
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import subprocess
from pathlib import Path
from typing import Any

import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfiltfilt


REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = REPO_ROOT / "public" / "audio" / "恋愛脳 - 七音阿卡莉（原唱完整版）.m4a"
DEFAULT_TIMELINE = REPO_ROOT / "materials" / "lyrics" / "renainou.ja.timeline.json"
DEFAULT_AUDIO_ANALYSIS = REPO_ROOT / "materials" / "analysis" / "renainou.audio.json"
DEFAULT_OUT_JSON = REPO_ROOT / "materials" / "lyrics" / "renainou.ja.words.json"
DEFAULT_OUT_TSV = REPO_ROOT / "materials" / "lyrics" / "renainou.ja.word-timing.review.tsv"
DEFAULT_OUT_ASS = REPO_ROOT / "materials" / "lyrics" / "renainou.ja.karaoke.ass"
DEFAULT_CACHE_WAV = REPO_ROOT / ".cache" / "audio" / "renainou_44100_stereo.wav"

SAMPLE_RATE = 44100
N_FFT = 2048
HOP_LENGTH = 256
GRID_DT = 0.01

PUNCT_OR_SPACE = set(" 　()（）「」『』！？!?….,、。・～〜")
SMALL_GLIDE = set("ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ")
MORA_HALF = set("ーっッ")

# Known natural lexical/phrase splits inside pure-hiragana or mixed stretches in RenaiNou
KNOWN_PHRASE_SPLITS: dict[str, list[str]] = {
    "恋愛脳": ["恋愛", "脳"],
    "まわるまわる": ["まわる", "まわる"],
    "これは": ["これは"],
    "いないいないよ": ["いない", "いないよ"],
    "っていうのは": ["っていうのは"],
    "っていうのも": ["っていうのも"],
    "こんがらがって": ["こんがらがって"],
    "どうにかして": ["どうにか", "して"],
    "どうしたら": ["どうしたら"],
    "わかってんだけど": ["わかってん", "だけど"],
    "わかってるよ": ["わかってるよ"],
    "ふりむいて": ["ふりむいて"],
    "ふわふわしている": ["ふわふわ", "している"],
    "からまって": ["からまって"],
    "こんなんだ": ["こんなんだ"],
    "どっちの": ["どっちの"],
    "ちょっとの": ["ちょっとの"],
    "なんて": ["なんて"],
    "ほら": ["ほら"],
    "だって": ["だって"],
    "ほんとは": ["ほんとは"],
    "じゃまだ": ["じゃまだ"],
    "まだ": ["まだ"],
    "いいの": ["いいの"],
    "あたしの": ["あたしの"],
    "ふたりの": ["ふたりの"],
    "いまだって": ["いまだって"],
    "かなり": ["かなり"],
    "やまない": ["やまない"],
    "おぼつかないほど": ["おぼつかない", "ほど"],
    "なお": ["なお"],
    "ずっと": ["ずっと"],
    "すらも": ["すらも"],
    "すら": ["すら"],
    "まで": ["まで"],
    "ちっとも": ["ちっとも"],
    "だから": ["だから"],
    "しか": ["しか"],
    "より": ["より"],
}


def strip_punct(text: str) -> str:
    """Remove spaces and punctuation for cross-reference matching."""
    return "".join(ch for ch in text if ch not in PUNCT_OR_SPACE)


def char_mora_weight(ch: str) -> float:
    """Return Japanese mora timing weight for a single character."""
    if ch in PUNCT_OR_SPACE:
        return 0.0
    if ch in SMALL_GLIDE:
        return 0.25
    if ch in MORA_HALF:
        return 0.75
    code = ord(ch)
    if 0x4E00 <= code <= 0x9FFF or ch == "々":
        return 1.6
    if ("0" <= ch <= "9"):
        return 0.85
    if ("A" <= ch <= "Z"):
        return 0.9
    if ("a" <= ch <= "z"):
        return 0.7
    return 1.0


def text_mora_weight(text: str) -> float:
    """Sum mora weights over a word chunk."""
    return sum(char_mora_weight(ch) for ch in text)


def char_class(ch: str) -> str:
    """Classify Japanese character script for natural chunk segmentation."""
    if ch in " 　":
        return "space"
    if ch in PUNCT_OR_SPACE:
        return "punct"
    code = ord(ch)
    if 0x4E00 <= code <= 0x9FFF or ch == "々":
        return "kanji"
    if 0x30A1 <= code <= 0x30FF or ch == "ー":
        return "kata"
    if ("0" <= ch <= "9") or ("A" <= ch <= "Z") or ("a" <= ch <= "z"):
        return "ascii"
    return "hira"


def split_japanese_chunks(jp: str) -> list[str]:
    """Split Japanese lyric cue into natural word/phrase chunks while preserving verbatim text."""
    if not jp:
        return []

    # 1. Split on explicit delimiters while keeping delimiters attached cleanly later
    raw_tokens: list[str] = []
    # Break around spaces and brackets/quotes first
    parts = re.split(r"([ 　()（）「」『』！？!?…]+)", jp)
    for part in parts:
        if not part:
            continue
        if all(c in PUNCT_OR_SPACE for c in part):
            raw_tokens.append(part)
            continue

        # Segment non-punctuation text by Japanese script & lexical cues
        i = 0
        n = len(part)
        while i < n:
            matched_known = None
            for cand in sorted(KNOWN_PHRASE_SPLITS.keys(), key=len, reverse=True):
                if part.startswith(cand, i):
                    matched_known = KNOWN_PHRASE_SPLITS[cand]
                    raw_tokens.extend(matched_known)
                    i += len(cand)
                    break
            if matched_known is not None:
                continue

            cls = char_class(part[i])
            if cls == "kanji" or (part[i].isdigit() and i + 1 < n and char_class(part[i + 1]) == "kanji"):
                j = i + 1
                while j < n and (char_class(part[j]) == "kanji" or part[j].isdigit()):
                    j += 1
                # Attach short trailing hiragana inflection/particle (up to 3 chars, or 4 if end of token)
                h_end = j
                while h_end < n and char_class(part[h_end]) == "hira" and (
                    (h_end - j) < 3 or (n - h_end == 1)
                ):
                    if any(part.startswith(k, h_end) for k in KNOWN_PHRASE_SPLITS):
                        break
                    # Stop before common auxiliary/pronoun starts
                    if part[h_end] in ("こ", "そ", "ど", "あ") and h_end + 1 < n and part[h_end + 1] in ("れ", "の", "っ"):
                        break
                    h_end += 1
                raw_tokens.append(part[i:h_end])
                i = h_end
            elif cls in ("kata", "ascii"):
                j = i + 1
                while j < n and char_class(part[j]) == cls:
                    j += 1
                # Attach single-char particle after katakana/ascii if short (e.g. を, が, は, に, も, で, の, と, や)
                raw_tokens.append(part[i:j])
                i = j
            else:
                # Hiragana run: break before kanji/kata/ascii or known phrase or after ~4 chars at natural mora boundary
                j = i + 1
                while j < n and char_class(part[j]) == "hira":
                    if any(part.startswith(k, j) for k in KNOWN_PHRASE_SPLITS):
                        break
                    if (j - i) >= 4 and part[j] not in SMALL_GLIDE and part[j] not in MORA_HALF:
                        # Avoid splitting right before single trailing particle
                        if n - j >= 2:
                            break
                    j += 1
                raw_tokens.append(part[i:j])
                i = j

    # 2. Merge pure-punctuation/space tokens into adjacent voiced tokens so every chunk has mora_weight > 0
    merged: list[str] = []
    pending_prefix = ""
    for tok in raw_tokens:
        if text_mora_weight(tok) <= 0.0:
            # Opening brackets/quotes attach forward; closing punctuation/spaces attach backward
            if merged and not any(c in "(「『" for c in tok):
                merged[-1] += tok
            elif merged and any(c in " 　" for c in tok) and not any(c in "(「『" for c in tok):
                merged[-1] += tok
            else:
                # If closing punct precedes opening punct (e.g. ") ("), split cleanly
                if merged and any(c in ")）」』！？!?…" for c in tok):
                    idx_open = next((idx for idx, ch in enumerate(tok) if ch in "(「『"), len(tok))
                    merged[-1] += tok[:idx_open]
                    pending_prefix += tok[idx_open:]
                else:
                    pending_prefix += tok
        else:
            merged.append(pending_prefix + tok)
            pending_prefix = ""

    if pending_prefix:
        if merged:
            merged[-1] += pending_prefix
        else:
            merged.append(pending_prefix)

    # 3. Merge tiny single-particle leftover chunks (weight <= 1.0) into previous chunk if cue has > 4 chunks
    # except keeping natural standalone words like ほら, まだ, なお
    if len(merged) >= 5:
        compact: list[str] = []
        for chunk in merged:
            core = strip_punct(chunk)
            if (
                compact
                and len(core) == 1
                and core in ("の", "が", "を", "に", "へ", "と", "や", "で", "は", "も", "か", "よ", "ね")
            ):
                compact[-1] += chunk
            else:
                compact.append(chunk)
        merged = compact

    assert "".join(merged) == jp, f"Verbatim mismatch: {merged!r} != {jp!r}"
    return merged


def ensure_stereo_wav(input_audio: Path, wav_path: Path, sample_rate: int = SAMPLE_RATE) -> Path:
    """Decode input audio to 44.1 kHz stereo 16-bit PCM WAV if missing or stale."""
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
        "2",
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
    """Normalize array to [0.0, 1.0] via 99th percentile."""
    clean = np.nan_to_num(arr, nan=0.0, posinf=0.0, neginf=0.0)
    if clean.size == 0:
        return clean
    p99 = float(np.percentile(clean, 99))
    if p99 <= 1e-9:
        peak = float(np.max(clean))
        return np.zeros_like(clean, dtype=np.float64) if peak <= 1e-9 else np.clip(clean / peak, 0.0, 1.0)
    return np.clip(clean / p99, 0.0, 1.0)


def extract_center_vocal_features(wav_path: Path) -> tuple[float, np.ndarray, np.ndarray, np.ndarray]:
    """Isolate center-panned harmonic vocal track and extract 5.8ms RMS and onset flux curves."""
    audio, sr = sf.read(str(wav_path), dtype="float32")
    if audio.ndim == 1:
        mid = audio
        side = np.zeros_like(audio)
    else:
        mid = 0.5 * (audio[:, 0] + audio[:, 1])
        side = 0.5 * (audio[:, 0] - audio[:, 1])

    duration_sec = float(len(mid)) / float(sr)
    s_mid = librosa.stft(mid, n_fft=N_FFT, hop_length=HOP_LENGTH)
    s_side = librosa.stft(side, n_fft=N_FFT, hop_length=HOP_LENGTH)

    pow_mid = np.abs(s_mid) ** 2
    pow_side = np.abs(s_side) ** 2
    center_mask = np.clip((pow_mid - 1.2 * pow_side) / (pow_mid + pow_side + 1e-8), 0.0, 1.0)
    y_center = librosa.istft(s_mid * center_mask, hop_length=HOP_LENGTH, length=len(mid))

    y_vocal_harm, _ = librosa.effects.hpss(y_center, margin=2.0)

    nyq = 0.5 * sr
    sos = butter(4, [250.0 / nyq, 3500.0 / nyq], btype="bandpass", output="sos")
    y_vocal = sosfiltfilt(sos, y_vocal_harm).astype(np.float32)

    rms_raw = librosa.feature.rms(y=y_vocal, frame_length=1024, hop_length=HOP_LENGTH)[0]
    rms_smooth = gaussian_filter1d(rms_raw, sigma=1.8)
    vocal_rms = normalize_p99(rms_smooth)

    flux_raw = librosa.onset.onset_strength(y=y_vocal, sr=sr, hop_length=HOP_LENGTH, fmin=250.0, fmax=3500.0)
    vocal_flux = normalize_p99(flux_raw)

    frame_times = librosa.frames_to_time(np.arange(len(vocal_rms)), sr=sr, hop_length=HOP_LENGTH)
    return duration_sec, frame_times, vocal_rms, vocal_flux


def refine_vocal_endpoints(
    start_sec: float,
    end_sec: float,
    prev_end_sec: float | None,
    next_start_sec: float | None,
    duration_sec: float,
    frame_times: np.ndarray,
    vocal_rms: np.ndarray,
) -> tuple[float, float]:
    """Refine active vocal start and end without bleeding into adjacent continuous cues."""
    cue_dur = max(0.25, end_sec - start_sec)
    allow_pre = prev_end_sec is None or (start_sec - prev_end_sec >= 0.15)
    allow_post = next_start_sec is None or (next_start_sec - end_sec >= 0.15)
    lo_win = max(0.0, start_sec - (0.08 if allow_pre else 0.0))
    hi_win = min(duration_sec, end_sec + (0.08 if allow_post else 0.0))
    mask = (frame_times >= lo_win) & (frame_times <= hi_win)
    if not np.any(mask):
        return start_sec, end_sec

    local_rms = vocal_rms[mask]
    local_t = frame_times[mask]
    local_peak = float(np.percentile(local_rms, 95))
    if local_peak <= 0.05:
        return start_sec, end_sec

    start_thresh = max(0.06, 0.22 * local_peak)
    start_cand_mask = (local_t >= lo_win) & (local_t <= min(end_sec - 0.25, start_sec + 0.18))
    v_start = start_sec
    if np.any(start_cand_mask):
        cand_idx = np.where(start_cand_mask & (local_rms >= start_thresh))[0]
        if cand_idx.size > 0:
            v_start = float(local_t[cand_idx[0]])

    end_thresh = max(0.05, 0.18 * local_peak)
    end_min = max(v_start + 0.25, start_sec + 0.35 * cue_dur)
    end_cand_mask = (local_t >= end_min) & (local_t <= hi_win)
    v_end = end_sec
    if np.any(end_cand_mask):
        cand_idx = np.where(end_cand_mask & (local_rms >= end_thresh))[0]
        if cand_idx.size > 0:
            v_end = float(local_t[cand_idx[-1]]) + 0.02
            v_end = min(hi_win, v_end)

    if v_end <= v_start + 0.15:
        return start_sec, end_sec
    return round(v_start, 3), round(v_end, 3)


def align_words_dp(
    words_text: list[str],
    v_start: float,
    v_end: float,
    frame_times: np.ndarray,
    vocal_rms: np.ndarray,
    vocal_flux: np.ndarray,
    beat_grid: np.ndarray,
) -> tuple[list[dict[str, Any]], float]:
    """Align word boundaries on a 10ms grid via Dynamic Programming."""
    k_words = len(words_text)
    weights = [max(0.25, text_mora_weight(w)) for w in words_text]
    total_weight = sum(weights)
    total_dur = max(0.15, v_end - v_start)

    if k_words == 1:
        return [
            {
                "text": words_text[0],
                "startSec": round(v_start, 3),
                "endSec": round(v_end, 3),
                "source": "vocal-onset-dp",
                "confidence": 0.85,
            }
        ], 0.85

    target_durs = [total_dur * (w / total_weight) for w in weights]
    n_grid = max(k_words + 1, int(round(total_dur / GRID_DT)) + 1)
    grid_t = np.linspace(v_start, v_end, n_grid)

    grid_rms = np.interp(grid_t, frame_times, vocal_rms)
    grid_flux = np.interp(grid_t, frame_times, vocal_flux)
    local_peak = max(float(np.percentile(grid_rms, 95)), 0.08)

    # Precompute boundary acoustic score at every grid point
    # High flux within +/-20ms (2 grid steps) + rms dip before boundary (-40ms..0ms) + beat proximity
    flux_window = np.array([
        float(np.max(grid_flux[max(0, idx - 2) : min(n_grid, idx + 3)])) for idx in range(n_grid)
    ])
    dip_score = np.array([
        max(0.0, float(grid_rms[min(n_grid - 1, idx + 2)] - np.min(grid_rms[max(0, idx - 4) : idx + 1]))) / local_peak
        for idx in range(n_grid)
    ])
    if beat_grid.size > 0:
        beat_dist = np.min(np.abs(grid_t[:, None] - beat_grid[None, :]), axis=1)
        beat_bonus = np.maximum(0.0, 1.0 - beat_dist / 0.03) * 0.25
    else:
        beat_bonus = np.zeros(n_grid)

    boundary_reward = 0.85 * flux_window + 0.55 * np.clip(dip_score, 0.0, 1.0) + beat_bonus
    mean_reward = float(np.mean(boundary_reward)) if boundary_reward.size else 0.0

    # DP over grid indices: dp[k, j] = min cost placing end of word k at grid_t[j]
    inf = 1e12
    dp = np.full((k_words, n_grid), inf, dtype=np.float64)
    back = np.full((k_words, n_grid), -1, dtype=np.int32)

    min_steps = [max(1, int(math.floor(max(0.05, 0.35 * td) / GRID_DT))) for td in target_durs]
    max_steps = [max(min_s + 1, int(math.ceil(max(0.30, 2.20 * td) / GRID_DT))) for min_s, td in zip(min_steps, target_durs)]

    # Ensure feasibility sum(min_steps) <= n_grid - 1
    if sum(min_steps) > n_grid - 1:
        min_steps = [1] * k_words

    # Word 0 starts at index 0
    td0 = max(target_durs[0], 0.12)
    for j in range(min_steps[0], min(n_grid - (k_words - 1), max_steps[0] + 1)):
        dur = grid_t[j] - grid_t[0]
        cost = ((dur - target_durs[0]) / td0) ** 2 - 0.35 * boundary_reward[j]
        dp[0, j] = cost
        back[0, j] = 0

    for k in range(1, k_words):
        tdk = max(target_durs[k], 0.12)
        j_start_min = sum(min_steps[: k + 1])
        j_end_max = n_grid - 1 if k == k_words - 1 else (n_grid - 1 - sum(min_steps[k + 1 :]))
        j_range = [n_grid - 1] if k == k_words - 1 else range(j_start_min, j_end_max + 1)

        for j in j_range:
            i_lo = max(sum(min_steps[:k]), j - max_steps[k])
            i_hi = j - min_steps[k]
            if i_hi < i_lo:
                continue
            prev_costs = dp[k - 1, i_lo : i_hi + 1]
            if np.all(prev_costs >= inf * 0.5):
                continue
            durs = grid_t[j] - grid_t[i_lo : i_hi + 1]
            dur_pen = ((durs - target_durs[k]) / tdk) ** 2
            rew = 0.0 if k == k_words - 1 else (0.35 * boundary_reward[j])
            totals = prev_costs + dur_pen - rew
            best_rel = int(np.argmin(totals))
            dp[k, j] = float(totals[best_rel])
            back[k, j] = i_lo + best_rel

    # Backtrack boundaries; fall back to pure mora proportional split if infeasible
    boundaries_idx = [0] * (k_words + 1)
    boundaries_idx[k_words] = n_grid - 1
    used_dp = dp[k_words - 1, n_grid - 1] < inf * 0.5

    if used_dp:
        cur = n_grid - 1
        for k in range(k_words - 1, -1, -1):
            prev = int(back[k, cur])
            if prev < 0:
                used_dp = False
                break
            boundaries_idx[k] = prev
            cur = prev

    if not used_dp:
        acc = 0.0
        for k in range(1, k_words):
            acc += target_durs[k - 1]
            boundaries_idx[k] = min(n_grid - 1 - (k_words - k), max(boundaries_idx[k - 1] + 1, int(round(acc / GRID_DT))))

    words_out: list[dict[str, Any]] = []
    confs: list[float] = []
    for k in range(k_words):
        i0 = boundaries_idx[k]
        i1 = boundaries_idx[k + 1]
        w_start = float(grid_t[i0])
        w_end = float(grid_t[i1])

        # Trim trailing silence valley (>= 50ms below 15% peak) just before next word start
        if k < k_words - 1 and (i1 - i0) > 7:
            valley_mask = grid_rms[i0 + 3 : i1] < 0.15 * local_peak
            if np.sum(valley_mask) >= 5:
                # Find trailing silent stretch right before i1
                last_voiced = i1
                for idx in range(i1 - 1, i0 + 2, -1):
                    if grid_rms[idx] >= 0.15 * local_peak:
                        last_voiced = idx + 1
                        break
                if i1 - last_voiced >= 5 and last_voiced > i0 + 2:
                    w_end = float(grid_t[last_voiced])

        rew_here = float(boundary_reward[i0]) if k > 0 else float(flux_window[i0])
        contrast = max(0.0, rew_here - 0.5 * mean_reward)
        conf = round(float(np.clip(0.45 + 0.55 * contrast, 0.35, 0.98)), 3) if used_dp else 0.35
        source = "vocal-onset-dp" if (used_dp and rew_here >= max(0.20, mean_reward * 0.85)) else "mora-prior"
        confs.append(conf)
        words_out.append(
            {
                "text": words_text[k],
                "startSec": round(w_start, 3),
                "endSec": round(max(w_start + 0.01, w_end), 3),
                "source": source,
                "confidence": conf,
            }
        )

    # Enforce strict monotonic guarantee after rounding
    for k in range(k_words):
        if k > 0 and words_out[k]["startSec"] < words_out[k - 1]["endSec"]:
            words_out[k]["startSec"] = words_out[k - 1]["endSec"]
        if words_out[k]["endSec"] <= words_out[k]["startSec"]:
            words_out[k]["endSec"] = round(words_out[k]["startSec"] + 0.01, 3)

    return words_out, round(float(np.mean(confs)), 3)


def subdivide_word_chars(words: list[dict[str, Any]], jp: str) -> list[dict[str, Any]]:
    """Subdivide each word's span into mora-weighted character timestamps."""
    chars_out: list[dict[str, Any]] = []
    for w in words:
        w_text = w["text"]
        ws = float(w["startSec"])
        we = float(w["endSec"])
        dur = max(0.0, we - ws)
        weights = [char_mora_weight(ch) for ch in w_text]
        tot_w = sum(weights)
        if tot_w <= 0.0:
            for ch in w_text:
                chars_out.append({"char": ch, "startSec": round(ws, 3), "endSec": round(ws, 3)})
            continue

        t_cur = ws
        voiced_seen = False
        remaining_w = tot_w
        for ch, wt in zip(w_text, weights):
            if wt <= 0.0:
                t_mark = t_cur if voiced_seen else ws
                chars_out.append({"char": ch, "startSec": round(t_mark, 3), "endSec": round(t_mark, 3)})
            else:
                voiced_seen = True
                frac = wt / tot_w
                remaining_w -= wt
                t_next = we if remaining_w <= 1e-6 else min(we, t_cur + dur * frac)
                chars_out.append({"char": ch, "startSec": round(t_cur, 3), "endSec": round(max(t_cur, t_next), 3)})
                t_cur = t_next

    assert "".join(c["char"] for c in chars_out) == jp
    return chars_out


def fmt_min_sec(sec: float) -> str:
    """Format seconds as MM:SS.cc."""
    mins = int(sec // 60)
    rem = sec - mins * 60
    return f"{mins:02d}:{rem:05.2f}"


def fmt_ass_time(sec: float) -> str:
    """Format seconds as H:MM:SS.cc for ASS subtitles."""
    cs_total = max(0, int(round(sec * 100)))
    cs = cs_total % 100
    s_total = cs_total // 100
    s = s_total % 60
    m_total = s_total // 60
    m = m_total % 60
    h = m_total // 60
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def write_karaoke_ass(cues_out: list[dict[str, Any]], out_ass: Path) -> None:
    """Write 1920x1080 ASS file with Lead/Call/Response styles and \\kf karaoke tags."""
    header = """[Script Info]
Title: RenaiNou Japanese Karaoke Preview
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Lead,Microsoft YaHei UI,64,&H0066D9FF,&H00FFFFFF,&H00181828,&H64000000,-1,0,0,0,100,100,1,0,1,3.5,1.5,2,60,60,72,1
Style: Call,Microsoft YaHei UI,64,&H0066D9FF,&H00FFFFFF,&H00181828,&H64000000,-1,0,0,0,100,100,1,0,1,3.5,1.5,2,60,60,140,1
Style: Response,Microsoft YaHei UI,54,&H00FF99EE,&H00FFE6FA,&H00241030,&H64000000,-1,0,0,0,100,100,1,0,1,3.0,1.2,2,60,60,72,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    style_map = {"lead": "Lead", "call": "Call", "response": "Response"}
    lines = [header]

    for cue in cues_out:
        line_start = min(float(cue["startSec"]), float(cue["vocalStartSec"]))
        line_end = max(float(cue["endSec"]), float(cue["vocalEndSec"]))
        style = style_map.get(cue.get("role", "lead"), "Lead")

        words = cue["words"]
        parts: list[str] = []
        lead_in_cs = max(0, int(round((float(words[0]["startSec"]) - line_start) * 100)))
        if lead_in_cs > 0:
            parts.append(f"{{\\k{lead_in_cs}}}")

        for idx, w in enumerate(words):
            ws = float(w["startSec"])
            we = float(w["endSec"])
            dur_cs = max(1, int(round((we - ws) * 100)))
            parts.append(f"{{\\kf{dur_cs}}}{w['text']}")
            if idx + 1 < len(words):
                gap_cs = max(0, int(round((float(words[idx + 1]["startSec"]) - we) * 100)))
                if gap_cs > 0:
                    parts.append(f"{{\\k{gap_cs}}}")

        dialogue = f"Dialogue: 0,{fmt_ass_time(line_start)},{fmt_ass_time(line_end)},{style},,0,0,0,,{''.join(parts)}\n"
        lines.append(dialogue)

    out_ass.parent.mkdir(parents=True, exist_ok=True)
    out_ass.write_text("".join(lines), encoding="utf-8-sig")


def cross_check_review_tsv(cues_out: list[dict[str, Any]], ref_tsv: Path) -> None:
    """Compare aligned jp-022..jp-029 word timings against the user's existing review TSV."""
    if not ref_tsv.exists():
        print(f"Reference TSV not found, skipping cross-check: {ref_tsv}")
        return

    by_id = {c["id"]: c for c in cues_out}
    ref_rows_by_cue: dict[str, list[dict[str, Any]]] = {}
    with ref_tsv.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, delimiter="\t")
        for row in reader:
            cid = row["句ID"].strip()
            ref_rows_by_cue.setdefault(cid, []).append(
                {
                    "word": row["字组"].strip(),
                    "start": float(row["开始(全曲秒)"]),
                    "end": float(row["结束(全曲秒)"]),
                }
            )

    print("\n=== Cross-check vs renainou.chorus-word-timing.review.tsv (jp-022..jp-029) ===")
    start_deltas: list[float] = []
    end_deltas: list[float] = []
    for cid in sorted(ref_rows_by_cue.keys()):
        cue = by_id.get(cid)
        if not cue:
            continue
        ref_list = ref_rows_by_cue[cid]
        our_list = cue["words"]
        print(
            f"[{cid}] timeline=[{cue['startSec']:.2f}, {cue['endSec']:.2f}] "
            f"vocal=[{cue['vocalStartSec']:.2f}, {cue['vocalEndSec']:.2f}] | {cue['jp']}"
        )
        # Match by stripped text order
        our_by_core = [(strip_punct(w["text"]), w) for w in our_list]
        for r in ref_list:
            rcore = strip_punct(r["word"])
            matched = next((w for core, w in our_by_core if core == rcore), None)
            if matched is None:
                print(f"  ref={r['word']:8s} [{r['start']:.2f}, {r['end']:.2f}]  |  no exact chunk match in {[w['text'] for w in our_list]}")
                continue
            ds = matched["startSec"] - r["start"]
            de = matched["endSec"] - r["end"]
            start_deltas.append(abs(ds))
            end_deltas.append(abs(de))
            flag = "  <-- >0.15s drift" if (abs(ds) > 0.15 or abs(de) > 0.15) else ""
            print(
                f"  {r['word']:8s}: ref=[{r['start']:6.2f}, {r['end']:6.2f}] | "
                f"ours=[{matched['startSec']:6.2f}, {matched['endSec']:6.2f}] | "
                f"dStart={ds:+5.2f}s dEnd={de:+5.2f}s{flag}"
            )

    if start_deltas:
        all_d = start_deltas + end_deltas
        print(
            f"Summary matched words={len(start_deltas)}: "
            f"mean |dStart|={np.mean(start_deltas):.3f}s, mean |dEnd|={np.mean(end_deltas):.3f}s, "
            f"max |delta|={np.max(all_d):.3f}s"
        )


def main() -> None:
    parser = argparse.ArgumentParser(description="Align Japanese lyrics at word and char level via stereo center-vocal DP.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--timeline", type=Path, default=DEFAULT_TIMELINE)
    parser.add_argument("--audio-analysis", type=Path, default=DEFAULT_AUDIO_ANALYSIS)
    parser.add_argument("--review-ref", type=Path, default=None)
    parser.add_argument("--out-json", type=Path, default=DEFAULT_OUT_JSON)
    parser.add_argument("--out-tsv", type=Path, default=DEFAULT_OUT_TSV)
    parser.add_argument("--out-ass", type=Path, default=DEFAULT_OUT_ASS)
    args = parser.parse_args()

    timeline = json.loads(args.timeline.read_text(encoding="utf-8"))
    cues = timeline["cues"]

    beat_grid = np.array([], dtype=np.float64)
    if args.audio_analysis.exists():
        audio_meta = json.loads(args.audio_analysis.read_text(encoding="utf-8"))
        beats = np.array([float(b["timeSec"]) for b in audio_meta.get("beats", [])], dtype=np.float64)
        if beats.size >= 2:
            half_beats = 0.5 * (beats[:-1] + beats[1:])
            beat_grid = np.sort(np.concatenate([beats, half_beats]))

    wav_path = ensure_stereo_wav(args.input, DEFAULT_CACHE_WAV, SAMPLE_RATE)
    duration_sec, frame_times, vocal_rms, vocal_flux = extract_center_vocal_features(wav_path)
    print(f"Extracted stereo center-vocal features ({duration_sec:.2f}s, {len(frame_times)} frames @ {1000*HOP_LENGTH/SAMPLE_RATE:.2f}ms/hop)")

    cues_out: list[dict[str, Any]] = []
    tsv_rows: list[list[str]] = []
    dp_count = 0
    total_words = 0
    all_confs: list[float] = []

    for idx_cue, cue in enumerate(cues):
        cid = cue["id"]
        role = cue.get("role", "lead")
        jp = cue["jp"]
        start_sec = float(cue["startSec"])
        end_sec = float(cue["endSec"])
        prev_end = float(cues[idx_cue - 1]["endSec"]) if idx_cue > 0 else None
        next_start = float(cues[idx_cue + 1]["startSec"]) if idx_cue + 1 < len(cues) else None

        v_start, v_end = refine_vocal_endpoints(
            start_sec, end_sec, prev_end, next_start, duration_sec, frame_times, vocal_rms
        )
        words_text = split_japanese_chunks(jp)
        words, avg_conf = align_words_dp(words_text, v_start, v_end, frame_times, vocal_rms, vocal_flux, beat_grid)
        chars = subdivide_word_chars(words, jp)

        vocal_start = float(words[0]["startSec"])
        vocal_end = float(words[-1]["endSec"])

        for w in words:
            total_words += 1
            if w["source"] == "vocal-onset-dp":
                dp_count += 1
            all_confs.append(float(w["confidence"]))
            dur = float(w["endSec"]) - float(w["startSec"])
            tsv_rows.append(
                [
                    cid,
                    role,
                    jp,
                    w["text"],
                    f"{w['startSec']:.2f}",
                    f"{w['endSec']:.2f}",
                    f"{dur:.2f}",
                    fmt_min_sec(float(w["startSec"])),
                    fmt_min_sec(float(w["endSec"])),
                    w["source"],
                    f"{w['confidence']:.2f}",
                    "人声中心提取+起音DP对齐；待试听复核",
                ]
            )

        cues_out.append(
            {
                "id": cid,
                "role": role,
                "jp": jp,
                "startSec": start_sec,
                "endSec": end_sec,
                "vocalStartSec": round(vocal_start, 3),
                "vocalEndSec": round(vocal_end, 3),
                "avgConfidence": avg_conf,
                "words": words,
                "chars": chars,
            }
        )

    out_payload = {
        "title": timeline.get("title", "恋愛脳"),
        "language": timeline.get("language", "ja"),
        "method": "stereo-center-vocal-onset-dp",
        "audio": {
            "file": args.input.name,
            "durationSec": round(duration_sec, 3),
        },
        "summary": {
            "cueCount": len(cues_out),
            "wordCount": total_words,
            "dpAlignedWords": dp_count,
            "dpAlignedRatio": round(dp_count / max(1, total_words), 3),
            "meanConfidence": round(float(np.mean(all_confs)) if all_confs else 0.0, 3),
        },
        "cues": cues_out,
    }

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(out_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    args.out_tsv.parent.mkdir(parents=True, exist_ok=True)
    with args.out_tsv.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, delimiter="\t")
        writer.writerow(
            [
                "句ID",
                "角色",
                "整句原文",
                "字组",
                "开始(全曲秒)",
                "结束(全曲秒)",
                "时长(秒)",
                "开始(分:秒)",
                "结束(分:秒)",
                "来源",
                "置信度",
                "校对状态",
            ]
        )
        writer.writerows(tsv_rows)

    write_karaoke_ass(cues_out, args.out_ass)

    print(
        f"Wrote {args.out_json}, {args.out_tsv}, {args.out_ass} | "
        f"cues={len(cues_out)}, words={total_words}, dp={dp_count} ({100*dp_count/max(1,total_words):.1f}%), "
        f"meanConf={out_payload['summary']['meanConfidence']}"
    )
    if args.review_ref is not None:
        cross_check_review_tsv(cues_out, args.review_ref)


if __name__ == "__main__":
    main()
