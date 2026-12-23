#!/usr/bin/env python3
"""Lift painted plates off paper and write transparent PNGs."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

OUT = Path("/workspace/public/art/painted")
OUT.mkdir(parents=True, exist_ok=True)


def flood_matte(src, dest, crop=None, max_w=780, tol=28):
    import cv2
    im = Image.open(src).convert("RGB")
    if crop:
        im = im.crop(crop)
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flood = arr.copy()
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (0, h // 2)]:
        cv2.floodFill(flood, mask, seed, (0, 0, 0), (tol, tol, tol), (tol, tol, tol), flags=4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    paper = mask[1:-1, 1:-1] > 0
    alpha = np.where(paper, 0, 255).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    rgba = im.convert("RGBA")
    rgba.putalpha(Image.fromarray(alpha, "L"))
    bbox = rgba.split()[-1].point(lambda v: 255 if v > 18 else 0).getbbox()
    if bbox:
        l, t, r, b = bbox
        rgba = rgba.crop((max(0, l - 4), max(0, t - 4), min(rgba.width, r + 4), min(rgba.height, b + 4)))
    if rgba.width > max_w:
        hh = int(rgba.height * max_w / rgba.width)
        rgba = rgba.resize((max_w, hh), Image.Resampling.LANCZOS)
    rgba.save(dest, "PNG", optimize=True)
    print(dest.name, rgba.size)


def matte(src, dest, crop=None, paper="light", max_w=780):
    im = Image.open(src).convert("RGB")
    if crop:
        im = im.crop(crop)
    arr = np.asarray(im).astype(np.float32)
    if paper == "light":
        # distance from near-white / cream paper
        paper_rgb = np.median(arr.reshape(-1, 3), axis=0)
        # use corners as paper sample
        corners = np.concatenate([
            arr[:12, :12].reshape(-1, 3),
            arr[:12, -12:].reshape(-1, 3),
            arr[-12:, :12].reshape(-1, 3),
            arr[-12:, -12:].reshape(-1, 3),
        ])
        paper_rgb = np.median(corners, axis=0)
        dist = np.linalg.norm(arr - paper_rgb, axis=2)
        alpha = np.clip((dist - 18) / 28, 0, 1)
    else:
        lum = arr.mean(axis=2)
        alpha = np.clip((lum - 28) / 30, 0, 1)
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8), "L")
    alpha_img = alpha_img.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    rgba = im.convert("RGBA")
    rgba.putalpha(alpha_img)
    bbox = rgba.split()[-1].point(lambda v: 255 if v > 18 else 0).getbbox()
    if bbox:
        l, t, r, b = bbox
        rgba = rgba.crop((max(0, l - 6), max(0, t - 6), min(rgba.width, r + 6), min(rgba.height, b + 6)))
    if rgba.width > max_w:
        h = int(rgba.height * max_w / rgba.width)
        rgba = rgba.resize((max_w, h), Image.Resampling.LANCZOS)
    rgba.save(dest, "PNG", optimize=True)
    print(dest.name, rgba.size)


def main():
    holly = Path("/tmp/art-src/more/holly.jpg")
    if holly.exists():
        im = Image.open(holly)
        w, h = im.size
        flood_matte(holly, OUT / "holly.png", crop=(int(w * 0.04), int(h * 0.02), int(w * 0.96), int(h * 0.78)), tol=32)
    # Rematte balloons from the Rackham plate if the current file is still a rectangle.
    fan = Path("/tmp/art-src/fan.jpg")
    if fan.exists():
        matte(fan, OUT / "fan.png", paper="dark", max_w=640)
    balloons = OUT / "balloons.png"
    if balloons.exists():
        im = Image.open(balloons)
        if im.mode != "RGBA" or im.split()[-1].getextrema()[0] > 10:
            src = Path("/tmp/art-src/rackham-balloons-hi.png")
            if src.exists():
                plate = Image.open(src)
                w, h = plate.size
                matte(src, balloons, crop=(int(w * 0.045), int(h * 0.02), int(w * 0.30), int(h * 0.175)), paper="light", max_w=560)


if __name__ == "__main__":
    main()
