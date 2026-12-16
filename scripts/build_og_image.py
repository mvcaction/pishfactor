"""Build 1200x630 Open Graph PNG for link previews."""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "og-image.png"
HERO = ROOT / "assets" / "screens" / "01-hero.png"
W, H = 1200, 630

try:
    import arabic_reshaper
    from bidi.algorithm import get_display
except ImportError:
    print("pip install arabic-reshaper python-bidi pillow", file=sys.stderr)
    raise


def fa(text: str) -> str:
    return get_display(arabic_reshaper.reshape(text))


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    names = ("tahomabd.ttf", "Tahoma Bold.ttf") if bold else ("tahoma.ttf", "Tahoma.ttf")
    windir = Path("C:/Windows/Fonts")
    for name in names:
        path = windir / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def rounded_rect(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int, int, int],
    radius: int,
    fill,
    outline=None,
    width: int = 0,
) -> None:
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def paste_phone(canvas: Image.Image, hero: Image.Image) -> None:
    frame_w, frame_h = 268, 548
    x0, y0 = 72, (H - frame_h) // 2
    shadow = Image.new("RGBA", (frame_w + 24, frame_h + 24), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    rounded_rect(sd, (12, 12, frame_w + 12, frame_h + 12), 32, fill=(20, 33, 61, 40))
    canvas.alpha_composite(shadow, (x0 - 12, y0 - 12))

    frame = Image.new("RGBA", (frame_w, frame_h), (0, 0, 0, 0))
    fd = ImageDraw.Draw(frame)
    rounded_rect(fd, (0, 0, frame_w - 1, frame_h - 1), 28, fill="#1a2332")
    inner = (12, 28, frame_w - 12, frame_h - 12)
    rounded_rect(fd, inner, 20, fill="#0d1117")

    screen_w = inner[2] - inner[0]
    screen_h = inner[3] - inner[1]
    scale = min(screen_w / hero.width, screen_h / hero.height)
    tw, th = int(hero.width * scale), int(hero.height * scale)
    shot = hero.resize((tw, th), Image.Resampling.LANCZOS)
    sx = inner[0] + (screen_w - tw) // 2
    sy = inner[1] + (screen_h - th) // 2
    frame.paste(shot, (sx, sy), shot)

    notch_w = int(frame_w * 0.36)
    fd.rounded_rectangle(
        ((frame_w - notch_w) // 2, 10, (frame_w + notch_w) // 2, 18),
        radius=99,
        fill="#0d1117",
    )
    canvas.alpha_composite(frame, (x0, y0))


def main() -> None:
    hero = Image.open(HERO).convert("RGBA")
    img = Image.new("RGB", (W, H), "#f8fafb")
    draw = ImageDraw.Draw(img)

    draw.ellipse((720, -80, 1180, 380), fill="#e3f5f1")
    draw.ellipse((-120, 320, 420, 760), fill="#edf8f6")

    rgba = img.convert("RGBA")
    paste_phone(rgba, hero)
    img = rgba.convert("RGB")
    draw = ImageDraw.Draw(img)

    tx = W - 80
    title_font = load_font(52, bold=True)
    sub_font = load_font(26)
    badge_font = load_font(22, bold=True)
    small_font = load_font(20)

    draw.text((tx, 140), fa("پیش‌فاکتور"), font=title_font, fill="#14213d", anchor="ra")
    draw.text(
        (tx, 210),
        fa("فاکتور، چک و انبار روی گوشی خودت"),
        font=sub_font,
        fill="#5c6b7a",
        anchor="ra",
    )
    draw.text(
        (tx, 265),
        fa("بدون ثبت‌نام · آفلاین برای کار روزانه"),
        font=small_font,
        fill="#5c6b7a",
        anchor="ra",
    )

    badge_text = fa("۱۵ فاکتور اول رایگان")
    pad_x, pad_y = 18, 10
    bbox = draw.textbbox((0, 0), badge_text, font=badge_font)
    bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    bx2, by1 = tx, 330
    bx1 = bx2 - bw - pad_x * 2
    by2 = by1 + bh + pad_y * 2
    rounded_rect(draw, (bx1, by1, bx2, by2), 12, fill="#0f9d8a")
    draw.text((bx2 - pad_x, by1 + pad_y - bbox[1]), badge_text, font=badge_font, fill="#ffffff", anchor="ra")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, "PNG", optimize=True)
    print(f"Wrote {OUT} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()