#!/usr/bin/env python3
"""Sync local derived analysis JSONs to Remotion's gitignored runtime dir
and export a sanitized public rhythm reference under docs/.
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent
MATERIALS_ANALYSIS = REPO_ROOT / "materials" / "analysis"
MATERIALS_LYRICS = REPO_ROOT / "materials" / "lyrics"
PUBLIC_LOCAL_DATA = REPO_ROOT / "public" / "data" / "local"
PUBLIC_RHYTHM_REF = REPO_ROOT / "docs" / "rhythm-reference.json"


def main() -> None:
    PUBLIC_LOCAL_DATA.mkdir(parents=True, exist_ok=True)
    files_to_copy = [
        (MATERIALS_ANALYSIS / "renainou.audio.json", PUBLIC_LOCAL_DATA / "renainou.audio.json"),
        (MATERIALS_ANALYSIS / "renainou.frames.60fps.json", PUBLIC_LOCAL_DATA / "renainou.frames.60fps.json"),
        (MATERIALS_LYRICS / "renainou.ja.words.json", PUBLIC_LOCAL_DATA / "renainou.ja.words.json"),
    ]

    copied = 0
    for src, dst in files_to_copy:
        if src.exists():
            shutil.copy2(src, dst)
            copied += 1
            print(f"Synced {src.relative_to(REPO_ROOT)} -> {dst.relative_to(REPO_ROOT)}")
        else:
            print(f"Skipped missing source: {src.relative_to(REPO_ROOT)}")

    audio_src = MATERIALS_ANALYSIS / "renainou.audio.json"
    if audio_src.exists():
        audio_data = json.loads(audio_src.read_text(encoding="utf-8"))
        sanitized = {
            "schemaVersion": 1,
            "durationSec": audio_data.get("durationSec"),
            "fps": audio_data.get("fps", 60),
            "bpm": audio_data.get("bpm"),
            "downbeatPhase": audio_data.get("downbeatPhase", 0),
            "counts": {
                "beats": len(audio_data.get("beats", [])),
                "downbeats": len(audio_data.get("downbeatsSec", [])),
                "onsets": len(audio_data.get("onsets", [])),
                "strongOnsets": len(audio_data.get("strongOnsetsSec", [])),
                "kickOnsets": len(audio_data.get("kickOnsets", [])),
                "snareOnsets": len(audio_data.get("snareOnsets", [])),
            },
            "beats": audio_data.get("beats", []),
            "downbeatsSec": audio_data.get("downbeatsSec", []),
            "strongOnsetsSec": audio_data.get("strongOnsetsSec", []),
            "sections": audio_data.get("sections", []),
        }
        PUBLIC_RHYTHM_REF.parent.mkdir(parents=True, exist_ok=True)
        PUBLIC_RHYTHM_REF.write_text(
            json.dumps(sanitized, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        print(f"Wrote sanitized rhythm reference -> {PUBLIC_RHYTHM_REF.relative_to(REPO_ROOT)}")

    print(f"Done. Synced {copied} local runtime data file(s).")


if __name__ == "__main__":
    main()
