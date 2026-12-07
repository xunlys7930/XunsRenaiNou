#!/usr/bin/env python3
"""Prepare and validate image/video assets for the RenaiNou Remotion MV.

Subcommands:
  --check
      Inspect public/assets/shots/ and public/assets/video/ against SHOT_MANIFEST
      in src/lib/storyboard.ts and report readiness.
  --normalize-image SRC DST [--overscan] [--pad-bg HEX] [--cutout-bg] [--tight] [--seal-bottom]
      Resize & cover (or pad with --pad-bg) an AI-generated illustration to
      1920x1080 (or 2304x1296 when --overscan is set for camera motion safety).
      With --cutout-bg, flood-fill border-connected pure white pixels to
      transparent RGBA while preserving enclosed white clothes/eyes.
      With --cutout-bg --tight, preserve native foreground resolution, crop
      tightly to alpha bounds with uniform padding, and optionally seal bottom
      row (--seal-bottom) for waist-up cutouts.
  --slice-sprite SRC COLS ROWS OUT_PREFIX [--overscan] [--cutout-bg] [--tight] [--seal-bottom]
      Slice an AI-generated COLS x ROWS sprite sheet into aligned individual
      frames (<OUT_PREFIX>.png, -b.png, -c.png, ...), uniformly scaled and
      bottom-center anchored so sprite loops play without jitter.
  --transcode-omni SRC DST
      Transcode a Gemini Omni 10s video clip into 60fps intra-frame H.264 MP4
      (-g 1 -an -pix_fmt yuv420p) for deterministic <OffthreadVideo> seeking.
"""

from __future__ import annotations

import argparse
import re
import subprocess
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent
STORYBOARD_TS = REPO_ROOT / "src" / "lib" / "storyboard.ts"
SHOTS_DIR = REPO_ROOT / "public" / "assets" / "shots"
VIDEO_DIR = REPO_ROOT / "public" / "assets" / "video"
LOCAL_FFMPEG = REPO_ROOT / ".cache" / "audio-venv" / "Scripts" / "ffmpeg.exe"


def resolve_ffmpeg() -> str:
    if LOCAL_FFMPEG.exists():
        return str(LOCAL_FFMPEG)
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return "ffmpeg"


def cutout_white_background(rgb: "np.ndarray", seal_bottom: bool = False) -> "np.ndarray":
    import numpy as np
    from scipy import ndimage

    rgb_u8 = np.asarray(rgb, dtype=np.uint8)
    min_rgb = rgb_u8.min(axis=2)
    max_rgb = rgb_u8.max(axis=2)
    chroma = max_rgb - min_rgb

    fg_seed = (min_rgb < 234) | (chroma > 20)
    if seal_bottom:
        row_cnt = fg_seed.sum(axis=1)
        fg_rows = np.where(row_cnt > 0)[0]
        if fg_rows.size > 0:
            last_row = int(fg_rows.max())
            peak_bot = int(row_cnt[max(0, last_row - 24) : last_row + 1].max())
            dense_rows = np.where(row_cnt[: last_row + 1] >= peak_bot * 0.5)[0]
            cut_row = int(dense_rows.max()) if dense_rows.size > 0 else last_row
            rgb_u8 = rgb_u8[: cut_row + 1]
            min_rgb = min_rgb[: cut_row + 1]
            max_rgb = max_rgb[: cut_row + 1]
            chroma = chroma[: cut_row + 1]

    # Detect border-connected near-white background; 4-connectivity prevents leaking
    # through diagonal pixels of thin dark ink outlines into white aprons/eyes.
    bg_cand = (min_rgb >= 234) & (chroma <= 20)
    labels, _ = ndimage.label(bg_cand)

    border_labels = set(np.unique(labels[0, :]))
    border_labels.update(np.unique(labels[:, 0]))
    border_labels.update(np.unique(labels[:, -1]))
    if not seal_bottom:
        border_labels.update(np.unique(labels[-1, :]))
    border_labels.discard(0)

    ext_bg = np.isin(labels, list(border_labels)) if border_labels else np.zeros_like(bg_cand)
    alpha = np.where(ext_bg, 0.0, 255.0).astype(np.float32)

    # Soft 2px exterior fringe feathering & white-matte defringe that stops at dark strokes
    struct4 = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], dtype=bool)
    step1_zone = ndimage.binary_dilation(ext_bg, structure=struct4) & ~ext_bg
    step1_fringe = step1_zone & (min_rgb >= 180) & (chroma <= 24)
    step2_zone = ndimage.binary_dilation(ext_bg | step1_fringe, structure=struct4) & ~(ext_bg | step1_fringe)
    step2_fringe = step2_zone & (min_rgb >= 205) & (chroma <= 22)

    if np.any(step1_fringe):
        w1 = np.clip((min_rgb[step1_fringe].astype(np.float32) - 180.0) / (234.0 - 180.0), 0.0, 1.0)
        alpha[step1_fringe] = 255.0 * (1.0 - 0.85 * w1)
    if np.any(step2_fringe):
        w2 = np.clip((min_rgb[step2_fringe].astype(np.float32) - 205.0) / (234.0 - 205.0), 0.0, 1.0)
        alpha[step2_fringe] = 255.0 * (1.0 - 0.45 * w2)

    rgb_out = rgb_u8.astype(np.float32)
    semi_mask = (alpha > 0.0) & (alpha < 255.0)
    if np.any(semi_mask):
        a = np.maximum(alpha[semi_mask, None] / 255.0, 0.08)
        rgb_out[semi_mask] = np.clip((rgb_out[semi_mask] - (1.0 - a) * 255.0) / a, 0.0, 255.0)

    rgba = np.zeros((rgb_u8.shape[0], rgb_u8.shape[1], 4), dtype=np.uint8)
    rgba[..., :3] = np.where(alpha[..., None] > 0, np.clip(np.round(rgb_out), 0, 255), 0).astype(np.uint8)
    rgba[..., 3] = np.clip(np.round(alpha), 0, 255).astype(np.uint8)
    return rgba


def _decode_rgb_raw(ffmpeg: str, src: Path, vf: str | None, out_w: int, out_h: int) -> "np.ndarray":
    import numpy as np

    cmd = [ffmpeg, "-y", "-i", str(src)]
    if vf:
        cmd.extend(["-vf", vf])
    cmd.extend(["-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    raw_proc = subprocess.run(cmd, capture_output=True)
    if raw_proc.returncode != 0:
        raise RuntimeError(f"Image decode failed:\n{raw_proc.stderr.decode('utf-8', errors='replace')}")
    return np.frombuffer(raw_proc.stdout, dtype=np.uint8).reshape((out_h, out_w, 3))


def _encode_rgba_png(ffmpeg: str, rgba: "np.ndarray", dst: Path) -> None:
    h, w = rgba.shape[:2]
    enc_proc = subprocess.run(
        [ffmpeg, "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{w}x{h}", "-i", "-", "-frames:v", "1", str(dst)],
        input=rgba.tobytes(),
        capture_output=True,
    )
    if enc_proc.returncode != 0:
        raise RuntimeError(f"RGBA PNG encode failed:\n{enc_proc.stderr.decode('utf-8', errors='replace')}")


def _pad_tight_rgba(rgba: "np.ndarray", pad_x: int = 18, pad_top: int = 18, pad_bot: int = 18) -> "np.ndarray":
    import numpy as np

    ys, xs = np.where(rgba[..., 3] > 20)
    if ys.size == 0:
        crop = rgba
    else:
        crop = np.ascontiguousarray(rgba[int(ys.min()) : int(ys.max()) + 1, int(xs.min()) : int(xs.max()) + 1])
    ch, cw = crop.shape[:2]
    canvas = np.zeros((ch + pad_top + pad_bot, cw + 2 * pad_x, 4), dtype=np.uint8)
    canvas[pad_top : pad_top + ch, pad_x : pad_x + cw] = crop
    return canvas


def _find_grid_splits(fg_counts: "np.ndarray", total_len: int, count: int) -> list[int]:
    splits = [0]
    win = max(1, int(round(total_len * 0.08)))
    for i in range(1, count):
        nominal = round(i * total_len / count)
        lo = max(splits[-1] + 1, nominal - win)
        hi = min(total_len - (count - i), nominal + win)
        best_start = -1
        best_len = 0
        run_start = -1
        for pos in range(lo, hi + 1):
            if int(fg_counts[pos]) == 0:
                if run_start < 0:
                    run_start = pos
            elif run_start >= 0:
                run_len = pos - run_start
                if run_len > best_len:
                    best_len = run_len
                    best_start = run_start
                run_start = -1
        if run_start >= 0:
            run_len = hi + 1 - run_start
            if run_len > best_len:
                best_len = run_len
                best_start = run_start
        if best_len > 0:
            splits.append(best_start + best_len // 2)
        else:
            sub = fg_counts[lo : hi + 1]
            splits.append(lo + int(sub.argmin()))
    splits.append(total_len)
    return splits


def normalize_image(
    src: Path,
    dst: Path,
    overscan: bool,
    pad_bg: str | None = None,
    cutout_bg: bool = False,
    tight: bool = False,
    seal_bottom: bool = False,
) -> None:
    if not src.exists():
        raise FileNotFoundError(f"Source image not found: {src}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = resolve_ffmpeg()

    if cutout_bg and tight:
        src_w, src_h = probe_image_size(ffmpeg, src)
        rgb = _decode_rgb_raw(ffmpeg, src, None, src_w, src_h)
        rgba = cutout_white_background(rgb, seal_bottom=seal_bottom)
        padded = _pad_tight_rgba(rgba, pad_x=18, pad_top=18, pad_bot=0 if seal_bottom else 18)
        _encode_rgba_png(ffmpeg, padded, dst)
        print(f"Normalized tight cutout -> {dst} ({padded.shape[1]}x{padded.shape[0]}, seal_bottom={seal_bottom})")
        return

    width, height = (2304, 1296) if overscan else (1920, 1080)
    if cutout_bg:
        vf = (
            f"scale={width}:{height}:force_original_aspect_ratio=decrease,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=#FFFFFF"
        )
        rgb = _decode_rgb_raw(ffmpeg, src, vf, width, height)
        rgba = cutout_white_background(rgb, seal_bottom=seal_bottom)
        _encode_rgba_png(ffmpeg, rgba, dst)
        print(f"Normalized image -> {dst} ({width}x{height}, cutout-bg RGBA)")
        return

    if pad_bg:
        color = pad_bg if pad_bg.startswith("#") else f"#{pad_bg}"
        vf = f"scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color={color}"
    else:
        vf = f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}"
    cmd = [ffmpeg, "-y", "-i", str(src), "-vf", vf, "-frames:v", "1", str(dst)]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"Image normalization failed:\n{proc.stderr}")
    mode = f"pad={pad_bg}" if pad_bg else "cover"
    print(f"Normalized image -> {dst} ({width}x{height}, {mode})")


def probe_image_size(ffmpeg: str, src: Path) -> tuple[int, int]:
    import struct

    with src.open("rb") as f:
        header = f.read(24)
    if len(header) >= 24 and header[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", header[16:24])

    proc = subprocess.run(
        [ffmpeg, "-i", str(src)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    m = re.search(r",\s*(\d{2,5})x(\d{2,5})\b", proc.stderr)
    if not m:
        raise RuntimeError(f"Could not probe image dimensions for {src}:\n{proc.stderr}")
    return int(m.group(1)), int(m.group(2))


def slice_sprite(
    src: Path,
    cols: int,
    rows: int,
    out_prefix: Path,
    overscan: bool,
    cutout_bg: bool = False,
    tight: bool = False,
    seal_bottom: bool = False,
) -> None:
    import numpy as np

    if not src.exists():
        raise FileNotFoundError(f"Source sprite sheet not found: {src}")
    if cols < 1 or rows < 1:
        raise ValueError("COLS and ROWS must be >= 1")

    ffmpeg = resolve_ffmpeg()
    src_w, src_h = probe_image_size(ffmpeg, src)
    sheet = _decode_rgb_raw(ffmpeg, src, None, src_w, src_h)

    fg_sheet = sheet.min(axis=2) < 235
    x_splits = _find_grid_splits(fg_sheet.sum(axis=0), src_w, cols)
    y_splits = _find_grid_splits(fg_sheet.sum(axis=1), src_h, rows)

    cells: list[tuple["np.ndarray", tuple[int, int, int, int]]] = []
    for r in range(rows):
        for c in range(cols):
            raw_cell = sheet[y_splits[r] : y_splits[r + 1], x_splits[c] : x_splits[c + 1]]
            if tight:
                sub = raw_cell
            else:
                pad_x = max(1, int(raw_cell.shape[1] * 0.02))
                pad_y = max(1, int(raw_cell.shape[0] * 0.02))
                sub = raw_cell[pad_y : raw_cell.shape[0] - pad_y, pad_x : raw_cell.shape[1] - pad_x]

            if cutout_bg:
                rgba = cutout_white_background(sub, seal_bottom=seal_bottom)
                fg = rgba[..., 3] > 20
            else:
                rgba = np.zeros((sub.shape[0], sub.shape[1], 4), dtype=np.uint8)
                rgba[..., :3] = sub
                rgba[..., 3] = 255
                fg = sub.min(axis=2) < 240

            ys, xs = np.where(fg)
            if ys.size == 0:
                bbox = (0, 0, rgba.shape[1], rgba.shape[0])
            else:
                bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            cells.append((rgba, bbox))

    out_prefix.parent.mkdir(parents=True, exist_ok=True)
    if cutout_bg and tight:
        pad_x, pad_top = 18, 18
        pad_bot = 0 if seal_bottom else 18
        max_fg_w = max(b[2] - b[0] for _, b in cells)
        max_fg_h = max(b[3] - b[1] for _, b in cells)
        canvas_w = max_fg_w + 2 * pad_x
        canvas_h = max_fg_h + pad_top + pad_bot
        for idx, (cell_rgba, (x0, y0, x1, y1)) in enumerate(cells):
            crop = np.ascontiguousarray(cell_rgba[y0:y1, x0:x1])
            ch, cw = crop.shape[:2]
            canvas = np.zeros((canvas_h, canvas_w, 4), dtype=np.uint8)
            dx = (canvas_w - cw) // 2
            dy = canvas_h - pad_bot - ch
            canvas[dy : dy + ch, dx : dx + cw] = crop
            suffix = "" if idx == 0 else f"-{chr(ord('a') + idx)}"
            dst = out_prefix.parent / f"{out_prefix.name}{suffix}.png"
            _encode_rgba_png(ffmpeg, canvas, dst)
            print(
                f"Sliced tight sprite {idx + 1}/{len(cells)} -> {dst} ({canvas_w}x{canvas_h}, seal_bottom={seal_bottom})"
            )
        return

    target_w, target_h = (2304, 1296) if overscan else (1920, 1080)
    max_fg_w = max(b[2] - b[0] for _, b in cells)
    max_fg_h = max(b[3] - b[1] for _, b in cells)
    scale = min((target_w * 0.88) / max(1, max_fg_w), (target_h * 0.88) / max(1, max_fg_h))
    anchor_y = int(round((target_h + max_fg_h * scale) * 0.5))
    center_x = target_w // 2

    for idx, (cell_rgba, (x0, y0, x1, y1)) in enumerate(cells):
        crop = np.ascontiguousarray(cell_rgba[y0:y1, x0:x1])
        ch, cw = crop.shape[:2]
        new_w = max(1, min(target_w, int(round(cw * scale))))
        new_h = max(1, min(target_h, int(round(ch * scale))))

        res_proc = subprocess.run(
            [
                ffmpeg,
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "-s",
                f"{cw}x{ch}",
                "-i",
                "-",
                "-vf",
                f"scale={new_w}:{new_h}:flags=lanczos",
                "-frames:v",
                "1",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "-",
            ],
            input=crop.tobytes(),
            capture_output=True,
        )
        if res_proc.returncode != 0:
            raise RuntimeError(f"Sprite cell resize failed:\n{res_proc.stderr.decode('utf-8', errors='replace')}")
        scaled = np.frombuffer(res_proc.stdout, dtype=np.uint8).reshape((new_h, new_w, 4))

        if cutout_bg:
            canvas = np.zeros((target_h, target_w, 4), dtype=np.uint8)
        else:
            canvas = np.full((target_h, target_w, 4), 255, dtype=np.uint8)

        dx = max(0, min(target_w - new_w, center_x - new_w // 2))
        dy = max(0, min(target_h - new_h, anchor_y - new_h))
        canvas[dy : dy + new_h, dx : dx + new_w] = scaled

        suffix = "" if idx == 0 else f"-{chr(ord('a') + idx)}"
        dst = out_prefix.parent / f"{out_prefix.name}{suffix}.png"
        _encode_rgba_png(ffmpeg, canvas, dst)
        print(f"Sliced sprite cell {idx + 1}/{len(cells)} -> {dst} ({target_w}x{target_h}, anchor=({center_x},{anchor_y}))")


def transcode_omni(src: Path, dst: Path) -> None:
    if not src.exists():
        raise FileNotFoundError(f"Source video not found: {src}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        resolve_ffmpeg(),
        "-y",
        "-i",
        str(src),
        "-an",
        "-r",
        "60",
        "-vf",
        "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "16",
        "-g",
        "1",
        "-pix_fmt",
        "yuv420p",
        str(dst),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"Omni video transcode failed:\n{proc.stderr}")
    print(f"Transcoded intra-frame 60fps video -> {dst}")


def check_assets() -> None:
    if not STORYBOARD_TS.exists():
        print(f"Storyboard manifest not found yet: {STORYBOARD_TS}")
        return

    text = STORYBOARD_TS.read_text(encoding="utf-8")
    asset_paths = sorted(set(re.findall(r"assetPath:\s*'([^']+)'", text)))
    frame_blocks = re.findall(r"framePaths:\s*\[([^\]]+)\]", text, flags=re.DOTALL)
    all_frame_paths: list[str] = []
    for block in frame_blocks:
        all_frame_paths.extend(re.findall(r"'([^']+)'", block))
    diff_paths = sorted(set(all_frame_paths) - set(asset_paths))
    video_paths = sorted(set(re.findall(r"videoPath:\s*'([^']+)'", text)))

    found_imgs = [p for p in asset_paths if (REPO_ROOT / "public" / p).exists()]
    found_diffs = [p for p in diff_paths if (REPO_ROOT / "public" / p).exists()]
    found_vids = [p for p in video_paths if (REPO_ROOT / "public" / p).exists()]

    print(f"Shots dir: {SHOTS_DIR.relative_to(REPO_ROOT)} | Video dir: {VIDEO_DIR.relative_to(REPO_ROOT)}")
    print(f"Image slots ready: {len(found_imgs)}/{len(asset_paths)}")
    print(f"Hand-drawn diff frames ready: {len(found_diffs)}/{len(diff_paths)}")
    print(f"Omni video slots ready: {len(found_vids)}/{len(video_paths)}")
    if video_paths:
        for vp in video_paths:
            status = "READY" if (REPO_ROOT / "public" / vp).exists() else "MISSING (fallback to image/animatic)"
            print(f"  [Omni] {vp}: {status}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare and validate RenaiNou MV image/video assets.")
    parser.add_argument("--check", action="store_true", help="Check asset readiness against src/lib/storyboard.ts")
    parser.add_argument("--normalize-image", nargs=2, metavar=("SRC", "DST"), help="Normalize image to 1080p/overscan PNG")
    parser.add_argument("--overscan", action="store_true", help="Use 2304x1296 (1.2x overscan) target size")
    parser.add_argument("--pad-bg", type=str, default=None, help="Pad to target aspect instead of cropping using hex color")
    parser.add_argument("--cutout-bg", action="store_true", help="Flood-fill border-connected white background to RGBA transparency")
    parser.add_argument("--tight", action="store_true", help="With --cutout-bg, crop tightly to foreground bounds at native resolution")
    parser.add_argument("--seal-bottom", action="store_true", help="With --cutout-bg, avoid seeding flood-fill from bottom row so open white skirts stay opaque")
    parser.add_argument(
        "--slice-sprite",
        nargs=4,
        metavar=("SRC", "COLS", "ROWS", "OUT_PREFIX"),
        help="Slice COLS x ROWS sprite sheet into aligned <OUT_PREFIX>.png, -b.png, ...",
    )
    parser.add_argument("--transcode-omni", nargs=2, metavar=("SRC", "DST"), help="Transcode Omni clip to 60fps intra-frame MP4")
    args = parser.parse_args()

    if args.normalize_image:
        normalize_image(
            Path(args.normalize_image[0]),
            Path(args.normalize_image[1]),
            args.overscan,
            args.pad_bg,
            args.cutout_bg,
            args.tight,
            args.seal_bottom,
        )
    if args.slice_sprite:
        slice_sprite(
            Path(args.slice_sprite[0]),
            int(args.slice_sprite[1]),
            int(args.slice_sprite[2]),
            Path(args.slice_sprite[3]),
            args.overscan,
            args.cutout_bg,
            args.tight,
            args.seal_bottom,
        )
    if args.transcode_omni:
        transcode_omni(Path(args.transcode_omni[0]), Path(args.transcode_omni[1]))
    if args.check or (not args.normalize_image and not args.slice_sprite and not args.transcode_omni):
        check_assets()


if __name__ == "__main__":
    main()
