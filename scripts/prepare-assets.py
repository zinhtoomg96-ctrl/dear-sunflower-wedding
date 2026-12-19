#!/usr/bin/env python3
"""Prepare Dear Sunflower public assets: clean opening names + couple cutout."""

from pathlib import Path

import numpy as np
from PIL import Image
from rembg import remove

ROOT = Path(__file__).resolve().parents[1]
INSPECT = Path("/tmp/ds-inspect")
INSPECT.mkdir(parents=True, exist_ok=True)


def build_opening_plate() -> None:
    """Opening.png has Ko & Chit baked in; the envelope video starts on a blank & plate."""
    opening = Image.open(ROOT / "Opening.png").convert("RGB")
    blank = Image.open(ROOT / "F2E147DB-FA93-4FB0-AEFD-E64FE81BBA16.jpeg").convert("RGB")
    plate = blank.resize(opening.size, Image.Resampling.LANCZOS)
    out = ROOT / "public" / "images" / "opening.png"
    plate.save(out, "PNG")
    plate.save(INSPECT / "opening-clean.png", "PNG")
    print("wrote opening plate", plate.size)


def extract_couple_cutout() -> None:
    intro = Image.open(ROOT / "Intro(1).png").convert("RGBA")
    iw, ih = intro.size
    # Hair starts ~32.7%; keep full heads. Names sit above this crop.
    y0 = int(ih * 0.312)
    crop = intro.crop((0, y0, iw, ih))
    print("crop", crop.size, "y0", y0)

    cut = remove(crop)  # default u2net — best result on this cartoon
    arr = np.array(cut)
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3].astype(np.float32)
    h, w = alpha.shape
    r = rgb[:, :, 0].astype(np.int16)
    g = rgb[:, :, 1].astype(np.int16)
    b = rgb[:, :, 2].astype(np.int16)
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    # Restore softened hair in the head band only.
    hair = (
        (r > 55)
        & (r < 175)
        & (g > 25)
        & (g < 120)
        & (b < 90)
        & (r > g)
        & (lum < 150)
        & (alpha > 18)
    )
    head_band = np.zeros((h, w), dtype=bool)
    head_band[: int(h * 0.36), int(w * 0.12) : int(w * 0.88)] = True
    alpha[hair & head_band] = np.maximum(alpha[hair & head_band], 230)

    # Drop leftover gold names / sky fringe without touching faces or bouquet.
    gold = (lum < 170) & (r > g) & (r - b > 35)
    top = np.arange(h)[:, None] < int(h * 0.05)
    alpha[gold & top] = 0
    sky = (b > r + 14) & (b > 160) & (lum > 150) & (alpha < 220)
    alpha[sky] = 0
    alpha[alpha < 22] = 0

    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    cut = Image.fromarray(arr)

    out = ROOT / "public" / "images" / "couple-cutout.png"
    cut.save(out, "PNG")
    cut.save(INSPECT / "couple-cutout-preview.png", "PNG")
    print("alpha coverage", round(100 * float(np.mean(arr[:, :, 3] > 12)), 2), "%")

    hero = Image.open(ROOT / "hero.jpeg").convert("RGBA")
    hw, hh = hero.size
    target_w = int(hw * 0.92)
    scale = target_w / cut.size[0]
    target_h = int(cut.size[1] * scale)
    placed = cut.resize((target_w, target_h), Image.Resampling.LANCZOS)
    canvas = hero.copy()
    x = (hw - target_w) // 2
    y = hh - target_h
    canvas.alpha_composite(placed, (x, max(0, y)))
    canvas.convert("RGB").save(INSPECT / "hero-composite.png", "PNG")
    print("wrote", out)


if __name__ == "__main__":
    build_opening_plate()
    extract_couple_cutout()
