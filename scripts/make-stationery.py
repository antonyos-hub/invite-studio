#!/usr/bin/env python3
"""Tinted cotton paper, dimensional wax seals, and perforated stamps."""
import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/workspace")
INVITES = ROOT / "invites"
OUT = ROOT / "public" / "stationery"
OUT.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def paper(rgb, path, seed, w=720, h=500):
    rng = np.random.default_rng(seed)
    base = np.zeros((h, w, 3), np.float32)
    base[:] = rgb
    noise = rng.normal(0, 7.5, (h, w, 1))
    fiber = rng.normal(0, 1, (h, w))
    # long cotton fibers
    for _ in range(420):
        x = int(rng.integers(0, w))
        y = int(rng.integers(0, h))
        length = int(rng.integers(8, 28))
        ang = rng.normal(0.2, 0.7)
        shade = rng.normal(0, 10)
        for t in range(length):
            xx = int(x + math.cos(ang) * t)
            yy = int(y + math.sin(ang) * t)
            if 0 <= xx < w and 0 <= yy < h:
                fiber[yy, xx] += shade
    fleck = rng.random((h, w))
    base += noise
    base += fiber[..., None] * 0.55
    base[fleck > 0.992] -= 18
    base[fleck < 0.004] += 14
    # soft deckled darkening at the edge
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(np.float32)
    vignette = np.clip(edge / 28, 0, 1)
    base *= 0.92 + 0.08 * vignette[..., None]
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")
    img = img.filter(ImageFilter.GaussianBlur(0.35))
    img.save(path, "JPEG", quality=74, optimize=True)


def seal(rgb, letter, path, seed):
    rng = np.random.default_rng(seed)
    size = 280
    yy, xx = np.mgrid[0:size, 0:size]
    cx = cy = size / 2
    ang = np.arctan2(yy - cy, xx - cx)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    wobble = (
        8 * np.sin(ang * 3 + seed)
        + 5 * np.sin(ang * 7 + 1.7)
        + 3 * np.sin(ang * 13 + 0.4)
    )
    radius = 98 + wobble * 0.66
    mask = dist <= radius
    # height: dome plus irregular rim
    dome = np.clip(1 - (dist / np.maximum(radius, 1)) ** 2, 0, 1)
    rim = np.clip(1 - np.abs(dist - radius) / 16, 0, 1)
    height = dome * 0.72 + rim * 0.28
    height += rng.normal(0, 0.015, height.shape)
    # lighting
    lx, ly, lz = -0.45, -0.55, 0.72
    gy, gx = np.gradient(height)
    nx, ny, nz = -gx * 18, -gy * 18, np.ones_like(height)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz)
    ndot = np.clip((nx * lx + ny * ly + nz * lz) / norm, 0, 1)
    spec = ndot ** 28
    color = np.zeros((size, size, 3), np.float32)
    base = np.array(rgb, np.float32)
    shade = 0.42 + 0.58 * ndot
    color[:] = base * shade[..., None]
    color += spec[..., None] * 70
    # darker pooled edge
    color *= (0.78 + 0.22 * dome)[..., None]

    img = Image.fromarray(np.clip(color, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    alpha = Image.fromarray((mask * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.8))
    img.putalpha(alpha)

    # embossed monogram
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    font = ImageFont.truetype(FONT, 78)
    bbox = draw.textbbox((0, 0), letter, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (size - tw) / 2 - bbox[0]
    ty = (size - th) / 2 - bbox[1] - 6
    deep = tuple(max(0, int(c * 0.45)) for c in rgb) + (235,)
    hi = tuple(min(255, c + 70) for c in rgb) + (190,)
    draw.text((tx + 1, ty + 2), letter, font=font, fill=deep)
    draw.text((tx - 1, ty - 1), letter, font=font, fill=hi)
    draw.text((tx, ty), letter, font=font, fill=deep)
    img = Image.alpha_composite(img, overlay)

    # contact shadow baked under the wax
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((48, 58, 236, 246), fill=(40, 28, 18, 70))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    out = Image.alpha_composite(shadow, img)
    out.save(path, "PNG", optimize=True)


def stamp(rgb, label, path):
    w, h = 120, 146
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    paper_rgb = tuple(min(255, c + 28) for c in rgb)
    ink = tuple(max(0, c - 70) for c in rgb)
    draw.rectangle((6, 6, w - 7, h - 7), fill=paper_rgb + (255,))
    # perforations
    for x in range(8, w - 6, 8):
        draw.ellipse((x - 3, 1, x + 3, 7), fill=(0, 0, 0, 0))
        draw.ellipse((x - 3, h - 8, x + 3, h - 2), fill=(0, 0, 0, 0))
    for y in range(8, h - 6, 8):
        draw.ellipse((1, y - 3, 7, y + 3), fill=(0, 0, 0, 0))
        draw.ellipse((w - 8, y - 3, w - 2, y + 3), fill=(0, 0, 0, 0))
    draw.rectangle((14, 16, w - 15, h - 28), outline=ink + (180,), width=1)
    font = ImageFont.truetype(FONT, 14)
    text = (label or "Post")[:10].upper()
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text(((w - tw) / 2, h - 24), text, font=font, fill=ink + (220,))
    img.save(path, "PNG", optimize=True)


def main():
    files = sorted(INVITES.glob("*.json"))
    for i, file in enumerate(files):
        inv = json.loads(file.read_text())
        slug = inv["slug"]
        ways = inv.get("colorways") or {
            "default": {
                "paper": inv.get("paper", "#E7E0D4"),
                "seal": inv.get("sealColor", "#8A8178"),
            }
        }
        stamp(hex_rgb(next(iter(ways.values())).get("paper", "#E7E0D4")), inv.get("stamp", "Post"), OUT / f"{slug}-stamp.png")
        for j, (key, way) in enumerate(ways.items()):
            paper_rgb = hex_rgb(way["paper"])
            seal_rgb = hex_rgb(way["seal"])
            paper(paper_rgb, OUT / f"{slug}-{key}-paper.jpg", seed=1000 + i * 17 + j)
            seal(seal_rgb, inv.get("monogram", slug[:1].upper()), OUT / f"{slug}-{key}-seal.png", seed=40 + i * 9 + j)
            print(slug, key)
    # keep a neutral default paper for older references
    paper((231, 224, 212), OUT / "cotton.jpg", seed=3)


if __name__ == "__main__":
    main()
