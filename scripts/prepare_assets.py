#!/usr/bin/env python3
"""Prepare and validate image/video assets for the RenaiNou Remotion MV.

Subcommands:
  --check
      Inspect public/assets/shots/ and public/assets/video/ against SHOT_MANIFEST
      in src/lib/storyboard.ts and report readiness.
  --normalize-image SRC DST [--overscan] [--pad-bg HEX] [--cutout-bg]
      Resize & cover (or pad with --pad-bg) an AI-generated illustration to
      1920x1080 (or 2304x1296 when --overscan is set for camera motion safety).
      With --cutout-bg, flood-fill border-connected pure white pixels to
      transparent RGBA while preserving enclosed white clothes/eyes.
  --slice-sprite SRC COLS ROWS OUT_PREFIX [--overscan] [--cutout-bg]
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


def cutout_white_background(rgb: "np.ndarray") -> "np.ndarray":
    import numpy as np
    from scipy import ndimage

    rgb_u8 = np.asarray(rgb, dtype=np.uint8)
    min_rgb = rgb_u8.min(axis=2)
    max_rgb = rgb_u8.max(axis=2)
    chroma = max_rgb - min_rgb

    # Detect border-connected near-white background; 4-connectivity prevents leaking
    # through diagonal pixels of thin dark ink outlines into white aprons/eyes.
    bg_cand = (min_rgb >= 234) & (chroma <= 20)
    labels, _ = ndimage.label(bg_cand)

    border_labels = set(np.unique(labels[0, :]))
    border_labels.update(np.unique(labels[-1, :]))
    border_labels.update(np.unique(labels[:, 0]))
    border_labels.update(np.unique(labels[:, -1]))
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


def normalize_image(
    src: Path,
    dst: Path,
    overscan: bool,
    pad_bg: str | None = None,
    cutout_bg: bool = False,
) -> None:
    if not src.exists():
        raise FileNotFoundError(f"Source image not found: {src}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    width, height = (2304, 1296) if overscan else (1920, 1080)
    ffmpeg = resolve_ffmpeg()

    if cutout_bg:
        import numpy as np

        vf = (
            f"scale={width}:{height}:force_original_aspect_ratio=decrease,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=#FFFFFF"
        )
        raw_proc = subprocess.run(
            [ffmpeg, "-y", "-i", str(src), "-vf", vf, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
            capture_output=True,
        )
        if raw_proc.returncode != 0:
            raise RuntimeError(f"Image decode failed:\n{raw_proc.stderr.decode('utf-8', errors='replace')}")
        rgb = np.frombuffer(raw_proc.stdout, dtype=np.uint8).reshape((height, width, 3))
        rgba = cutout_white_background(rgb)
        enc_proc = subprocess.run(
            [
                ffmpeg,
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "-s",
                f"{width}x{height}",
                "-i",
                "-",
                "-frames:v",
                "1",
                str(dst),
            ],
            input=rgba.tobytes(),
            capture_output=True,
        )
        if enc_proc.returncode != 0:
            raise RuntimeError(f"RGBA PNG encode failed:\n{enc_proc.stderr.decode('utf-8', errors='replace')}")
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
) -> None:
    import numpy as np

    if not src.exists():
        raise FileNotFoundError(f"Source sprite sheet not found: {src}")
    if cols < 1 or rows < 1:
        raise ValueError("COLS and ROWS must be >= 1")

    ffmpeg = resolve_ffmpeg()
    src_w, src_h = probe_image_size(ffmpeg, src)
    raw_proc = subprocess.run(
        [ffmpeg, "-y", "-i", str(src), "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    )
    if raw_proc.returncode != 0:
        raise RuntimeError(f"Sprite decode failed:\n{raw_proc.stderr.decode('utf-8', errors='replace')}")

    sheet = np.frombuffer(raw_proc.stdout, dtype=np.uint8).reshape((src_h, src_w, 3))
    cell_w = src_w // cols
    cell_h = src_h // rows
    pad_x = max(1, int(cell_w * 0.02))
    pad_y = max(1, int(cell_h * 0.02))

    cells: list[tuple["np.ndarray", tuple[int, int, int, int]]] = []
    for r in range(rows):
        for c in range(cols):
            raw_cell = sheet[r * cell_h : (r + 1) * cell_h, c * cell_w : (c + 1) * cell_w]
            sub = raw_cell[pad_y : cell_h - pad_y, pad_x : cell_w - pad_x]
            if cutout_bg:
                rgba = cutout_white_background(sub)
                fg = rgba[..., 3] > 20
            else:
                rgba = np.zeros((sub.shape[0], sub.shape[1], 4), dtype=np.uint8)
                rgba[..., :3] = sub
                rgba[..., 3] = 255
                fg = sub.min(axis=2) < 240

            ys, xs = np.where(fg)
            if ys.size == 0:
                bbox = (0, 0, sub.shape[1], sub.shape[0])
            else:
                bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            cells.append((rgba, bbox))

    target_w, target_h = (2304, 1296) if overscan else (1920, 1080)
    max_fg_w = max(b[2] - b[0] for _, b in cells)
    max_fg_h = max(b[3] - b[1] for _, b in cells)
    scale = min((target_w * 0.88) / max(1, max_fg_w), (target_h * 0.88) / max(1, max_fg_h))
    anchor_y = int(round((target_h + max_fg_h * scale) * 0.5))
    center_x = target_w // 2

    out_prefix.parent.mkdir(parents=True, exist_ok=True)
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
        enc_proc = subprocess.run(
            [
                ffmpeg,
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "-s",
                f"{target_w}x{target_h}",
                "-i",
                "-",
                "-frames:v",
                "1",
                str(dst),
            ],
            input=canvas.tobytes(),
            capture_output=True,
        )
        if enc_proc.returncode != 0:
            raise RuntimeError(f"Sprite cell PNG encode failed:\n{enc_proc.stderr.decode('utf-8', errors='replace')}")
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
        )
    if args.slice_sprite:
        slice_sprite(
            Path(args.slice_sprite[0]),
            int(args.slice_sprite[1]),
            int(args.slice_sprite[2]),
            Path(args.slice_sprite[3]),
            args.overscan,
            args.cutout_bg,
        )
    if args.transcode_omni:
        transcode_omni(Path(args.transcode_omni[0]), Path(args.transcode_omni[1]))
    if args.check or (not args.normalize_image and not args.slice_sprite and not args.transcode_omni):
        check_assets()


if __name__ == "__main__":
    main()
