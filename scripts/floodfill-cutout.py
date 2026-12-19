#!/usr/bin/env python3
"""Rebuild couple-cutout.png by flood-filling only from the outer border.

Interior pixels are never thresholded. Cartoon outlines act as barriers so
hair, faces, bouquet, and dress stay fully opaque.
"""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
INSPECT = Path("/tmp/ds-inspect")
INSPECT.mkdir(parents=True, exist_ok=True)


def outline_barriers(bgr: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (3, 3), 0)
    edges = cv2.Canny(blur, 28, 90)
    # Close small gaps in cartoon linework so fill cannot leak inward.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    barriers = cv2.dilate(edges, kernel, iterations=1)
    barriers = cv2.morphologyEx(barriers, cv2.MORPH_CLOSE, kernel, iterations=1)
    return barriers


def flood_from_border(bgr: np.ndarray, barriers: np.ndarray, lo: int) -> np.ndarray:
    h, w = bgr.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    # Mark outline barriers as already "filled" so flood fill cannot cross them.
    mask[1:-1, 1:-1][barriers > 0] = 255
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    work = bgr.copy()

    seeds: list[tuple[int, int]] = []
    for x in range(w):
        seeds.append((x, 0))
        seeds.append((x, h - 1))
    for y in range(h):
        seeds.append((0, y))
        seeds.append((w - 1, y))

    for x, y in seeds:
        if barriers[y, x] > 0:
            continue
        if mask[y + 1, x + 1] != 0:
            continue
        cv2.floodFill(work, mask, (x, y), 0, (lo, lo, lo), (lo, lo, lo), flags)
    return mask[1:-1, 1:-1]


def fill_interior_holes(fg: np.ndarray) -> np.ndarray:
    h, w = fg.shape
    inv = np.where(fg > 0, 0, 255).astype(np.uint8)
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    cv2.floodFill(inv, mask, (0, 0), 0, 0, 0, flags)
    holes = (fg == 0) & (mask[1:-1, 1:-1] == 0)
    out = fg.copy()
    out[holes] = 255
    return out


def keep_largest_component(fg: np.ndarray) -> np.ndarray:
    num, labels, stats, _ = cv2.connectedComponentsWithStats(
        (fg > 0).astype(np.uint8), connectivity=8
    )
    if num <= 1:
        return fg
    # Keep the largest non-background component (the couple).
    areas = stats[1:, cv2.CC_STAT_AREA]
    keep = 1 + int(np.argmax(areas))
    out = np.zeros_like(fg)
    out[labels == keep] = 255
    return out


def main() -> None:
    intro = cv2.imread(str(ROOT / "Intro(1).png"), cv2.IMREAD_COLOR)
    ih, iw = intro.shape[:2]
    y0 = int(ih * 0.312)
    crop = intro[y0:ih, 0:iw].copy()
    print("crop", crop.shape[1], crop.shape[0], "y0", y0)

    barriers = outline_barriers(crop)
    bg = flood_from_border(crop, barriers, lo=32)
    # Barrier pixels that sit on the silhouette stay foreground if they touch fg.
    fg = np.where(bg == 0, 255, 0).astype(np.uint8)
    fg[barriers > 0] = 255
    fg = fill_interior_holes(fg)
    fg = keep_largest_component(fg)
    fg = fill_interior_holes(fg)

    coverage = float(np.mean(fg > 0))
    print("coverage", round(coverage, 3))

    edge = cv2.Canny(fg, 40, 120)
    edge = cv2.dilate(edge, np.ones((3, 3), np.uint8), iterations=1)
    alpha = fg.copy()
    blurred = cv2.GaussianBlur(fg, (3, 3), 0)
    alpha[edge > 0] = blurred[edge > 0]
    interior = cv2.erode(fg, np.ones((3, 3), np.uint8), iterations=2)
    alpha[interior > 0] = 255

    rgba = cv2.cvtColor(crop, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = alpha
    out = ROOT / "public" / "images" / "couple-cutout.png"
    cv2.imwrite(str(out), rgba)
    cv2.imwrite(str(INSPECT / "couple-cutout-preview.png"), rgba)
    cv2.imwrite(str(INSPECT / "cutout-barriers.png"), barriers)

    hero = cv2.imread(str(ROOT / "hero.jpeg"))
    hh, hw = hero.shape[:2]
    target_w = int(hw * 0.92)
    scale = target_w / crop.shape[1]
    target_h = int(crop.shape[0] * scale)
    cut = cv2.resize(rgba, (target_w, target_h), interpolation=cv2.INTER_AREA)
    canvas = cv2.cvtColor(hero, cv2.COLOR_BGR2BGRA)
    x = (hw - target_w) // 2
    y = hh - target_h
    y0c = max(0, y)
    src_y0 = 0 if y >= 0 else -y
    roi = canvas[y0c:hh, x : x + target_w]
    src = cut[src_y0 : src_y0 + (hh - y0c), :]
    a = src[:, :, 3:4].astype(np.float32) / 255.0
    roi[:, :, :3] = (src[:, :, :3] * a + roi[:, :, :3] * (1 - a)).astype(np.uint8)
    cv2.imwrite(str(INSPECT / "hero-composite.png"), canvas)
    print("wrote", out)


if __name__ == "__main__":
    main()
