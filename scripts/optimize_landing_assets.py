#!/usr/bin/env python3
"""Resize screenshots to WebP for landing; optional web-optimized promo MP4."""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCREENS = ROOT / "assets" / "screens"
PROMO = ROOT / "assets" / "promo_60s_fa.mp4"
PROMO_POSTER = SCREENS / "promo-video-poster.jpg"
SCREEN_MAX_W = 440
WEBP_QUALITY = 82


def pngs() -> list[Path]:
    return sorted(SCREENS.glob("*.png"))


def to_webp(src: Path, *, max_w: int = SCREEN_MAX_W, quality: int = WEBP_QUALITY) -> Path:
    dest = src.with_suffix(".webp")
    im = Image.open(src)
    if im.width > max_w:
        h = int(im.height * max_w / im.width)
        im = im.resize((max_w, h), Image.Resampling.LANCZOS)
    im.save(dest, "WEBP", quality=quality, method=6)
    return dest


def ffmpeg_exe() -> str | None:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg")


def extract_promo_poster(ff: str, *, at_sec: float = 2.0) -> None:
    if not PROMO.is_file():
        print("skip poster: missing", PROMO, file=sys.stderr)
        return
    SCREENS.mkdir(parents=True, exist_ok=True)
    cmd = [
        ff,
        "-y",
        "-ss",
        str(at_sec),
        "-i",
        str(PROMO),
        "-vf",
        "scale=720:1280:force_original_aspect_ratio=decrease",
        "-vframes",
        "1",
        "-q:v",
        "2",
        "-update",
        "1",
        str(PROMO_POSTER),
    ]
    subprocess.run(cmd, check=True)
    kb = PROMO_POSTER.stat().st_size / 1024
    print(f"poster: {PROMO_POSTER.name} {kb:.0f} KB")


def compress_promo(ff: str, *, height: int = 1280, crf: int = 28) -> None:
    if not PROMO.is_file():
        print("skip promo: missing", PROMO, file=sys.stderr)
        return
    tmp = PROMO.with_suffix(".web.tmp.mp4")
    cmd = [
        ff,
        "-y",
        "-i",
        str(PROMO),
        "-vf",
        f"scale=-2:{height}",
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-crf",
        str(crf),
        "-movflags",
        "+faststart",
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-ac",
        "1",
        str(tmp),
    ]
    subprocess.run(cmd, check=True)
    backup = PROMO.with_suffix(".mp4.bak")
    if backup.exists():
        backup.unlink()
    PROMO.rename(backup)
    tmp.rename(PROMO)
    old_kb = backup.stat().st_size / 1024
    new_kb = PROMO.stat().st_size / 1024
    print(f"promo: {old_kb:.0f} KB -> {new_kb:.0f} KB (backup {backup.name})")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--skip-video", action="store_true")
    args = p.parse_args()

    for png in pngs():
        webp = to_webp(png)
        pk = png.stat().st_size / 1024
        wk = webp.stat().st_size / 1024
        print(f"{png.name}: {pk:.0f} KB PNG -> {webp.name} {wk:.0f} KB")

    if not args.skip_video:
        ff = ffmpeg_exe()
        if not ff:
            print("skip promo: ffmpeg not found", file=sys.stderr)
        else:
            extract_promo_poster(ff)
            compress_promo(ff)


if __name__ == "__main__":
    main()