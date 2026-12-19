#!/usr/bin/env python3
"""Refine couple-cutout.png alpha: restore hair, drop leftover meadow/sky."""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
INSPECT = Path("/tmp/ds-inspect")
INSPECT.mkdir(parents=True, exist_ok=True)

cut = Image.open(ROOT / "public" / "images" / "couple-cutout.png").convert("RGBA")
arr = np.array(cut)
rgb = arr[:, :, :3].astype(np.int16)
alpha = arr[:, :, 3].astype(np.float32)
h, w = alpha.shape
r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
lum = 0.299 * r + 0.587 * g + 0.114 * b

# Restore solid cartoon hair / outlines that rembg softened.
hair = (
    (r > 55)
    & (r < 175)
    & (g > 25)
    & (g < 120)
    & (b < 90)
    & (r > g)
    & (g >= b - 8)
    & (lum < 150)
)
# Only in the head band.
head_band = np.zeros((h, w), dtype=bool)
head_band[: int(h * 0.38), int(w * 0.12) : int(w * 0.88)] = True
alpha[hair & head_band & (alpha > 40)] = 255

# Drop leftover meadow greens and distant flowers not part of the bouquet.
meadow = (g > r + 10) & (g > b + 6) & (lum > 70) & (lum < 205)
# Keep bouquet greens: compact region around the held sunflowers.
bouquet = np.zeros((h, w), dtype=bool)
bouquet[int(h * 0.42) : int(h * 0.72), int(w * 0.32) : int(w * 0.72)] = True
alpha[meadow & ~bouquet] = 0

# Drop leftover sky-blue fringe.
sky = (b > r + 12) & (b > 150) & (lum > 145)
alpha[sky] = 0

# Knock out very faint halo.
alpha[alpha < 28] = 0

# Slight close to fill pinholes in hair, then feather edge.
mask = (alpha > 0).astype(np.uint8) * 255
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k, iterations=1)
# Do not expand into previously empty meadow: keep original alpha where mask grew outside.
grown = (mask > 0) & (arr[:, :, 3] == 0) & ~((hair & head_band))
alpha[grown] = 0
alpha = np.where(mask > 0, np.maximum(alpha, 0), 0)

# Feather remaining edge.
alpha_u8 = np.clip(alpha, 0, 255).astype(np.uint8)
edge = cv2.Canny(alpha_u8, 40, 120)
edge = cv2.dilate(edge, k, iterations=1)
blurred = cv2.GaussianBlur(alpha_u8, (3, 3), 0)
alpha_u8 = np.where(edge > 0, blurred, alpha_u8)

arr[:, :, 3] = alpha_u8
out = Image.fromarray(arr)
out.save(ROOT / "public" / "images" / "couple-cutout.png", "PNG")
out.save(INSPECT / "couple-cutout-preview.png", "PNG")

hero = Image.open(ROOT / "hero.jpeg").convert("RGBA")
hw, hh = hero.size
target_w = int(hw * 0.92)
scale = target_w / out.size[0]
target_h = int(out.size[1] * scale)
placed = out.resize((target_w, target_h), Image.Resampling.LANCZOS)
canvas = hero.copy()
x = (hw - target_w) // 2
y = hh - target_h
canvas.alpha_composite(placed, (x, max(0, y)))
canvas.convert("RGB").save(INSPECT / "hero-composite.png", "PNG")
print("refined", out.size, "coverage", round(100 * float(np.mean(alpha_u8 > 12)), 2))
