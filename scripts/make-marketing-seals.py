#!/usr/bin/env python3
"""Photoreal monogram seals, built from the gold wedding wax master."""
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/workspace")
INVITES = ROOT / "invites"
OUT = ROOT / "public" / "stationery"
MASTER = OUT / "wedding-noir-seal.webp"
FONT = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
MOTIF_SLUGS = {
    "baptism",
    "baby-shower",
    "first-birthday",
    "quinceanera",
    "graduation",
    "wedding",
}


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def seal_text(inv):
    letter = str(inv.get("letter") or "").strip()
    pair = re.match(r"^([A-Za-zÀ-ÿ])\s*[·.]\s*([A-Za-zÀ-ÿ])$", letter)
    if pair:
        return f"{pair.group(1)}·{pair.group(2)}"
    return str(inv.get("monogram") or letter[:1] or "S").upper()


def recolor(arr, target):
    rgb = arr[..., :3]
    alpha = arr[..., 3]
    lum = rgb.mean(axis=2, keepdims=True) / 255.0
    target = np.array(target, np.float32)
    spec = np.clip((lum - 0.72) / 0.28, 0, 1)
    colored = target * (0.34 + 0.98 * lum)
    highlight = np.minimum(255, target + 92)
    colored = colored * (1 - spec * 0.55) + highlight * (spec * 0.55)
    wax = alpha > 40
    out = arr.copy()
    out[..., :3] = np.where(wax[..., None], np.clip(colored, 0, 255), rgb)
    return out


def blank_well(arr):
    alpha = arr[..., 3]
    rgb = arr[..., :3]
    h, w = alpha.shape
    yy, xx = np.mgrid[0:h, 0:w]
    wax = alpha > 160
    if not wax.any():
        return arr
    ys, xs = np.where(wax)
    cy, cx = ys.mean(), xs.mean()
    radius = np.percentile(np.sqrt((ys - cy) ** 2 + (xs - cx) ** 2), 92)
    dist = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2)
    well = dist < radius * 0.54
    ring = (dist >= radius * 0.545) & (dist < radius * 0.62) & wax
    if not ring.any():
        return arr
    fill = np.median(rgb[ring], axis=0)
    dome = np.clip(1 - (dist / np.maximum(radius * 0.56, 1)) ** 2, 0, 1)
    shade = 0.92 + 0.10 * dome
    painted = fill * shade[..., None]
    feather = np.clip((radius * 0.54 - dist) / 6, 0, 1) * well
    out = arr.copy()
    mixed = rgb * (1 - feather[..., None]) + painted * feather[..., None]
    cleaned = Image.fromarray(np.clip(mixed, 0, 255).astype(np.uint8), "RGB").filter(ImageFilter.GaussianBlur(0.8))
    clean_rgb = np.array(cleaned).astype(np.float32)
    mix2 = mixed * (1 - feather[..., None]) + clean_rgb * feather[..., None]
    out[..., :3] = np.where(wax[..., None], np.clip(mix2, 0, 255), rgb)
    return out


def stamp_text(img, rgb, text):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    size = 54 if len(text) > 2 else 92
    font = ImageFont.truetype(FONT, size)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (img.size[0] - tw) / 2 - bbox[0]
    ty = (img.size[1] - th) / 2 - bbox[1] - 4
    deep = tuple(max(0, int(c * 0.32)) for c in rgb) + (245,)
    hi = tuple(min(255, int(c + 96)) for c in rgb) + (220,)
    draw.text((tx + 1.8, ty + 2.4), text, font=font, fill=hi)
    draw.text((tx - 1.6, ty - 1.8), text, font=font, fill=deep)
    draw.text((tx, ty), text, font=font, fill=deep)
    return Image.alpha_composite(img, overlay)


def monogram_seal(target, text, path):
    master = np.array(Image.open(MASTER).convert("RGBA")).astype(np.float32)
    colored = blank_well(recolor(master, target))
    img = Image.fromarray(colored.astype(np.uint8), "RGBA")
    stamp_text(img, target, text).save(path, "WEBP", quality=90, method=4)


def tint_seal(src, dst, target_rgb):
    im = Image.open(src).convert("RGBA")
    arr = np.array(im).astype(np.float32)
    rgb = arr[..., :3]
    alpha = arr[..., 3]
    lum = rgb.mean(axis=2, keepdims=True) / 255.0
    target = np.array(target_rgb, np.float32)
    tinted = target * (0.38 + 0.78 * lum)
    spec = np.clip((lum - 0.78) / 0.22, 0, 1)
    highlight = np.minimum(255, target + 86)
    tinted = tinted * (1 - spec) + highlight * spec
    wax = alpha > 170
    out = arr.copy()
    out[..., :3] = np.where(wax[..., None], np.clip(tinted, 0, 255), rgb)
    Image.fromarray(out.astype(np.uint8), "RGBA").save(dst, "WEBP", quality=88, method=4)


def main():
    if not MASTER.exists():
        raise SystemExit(f"missing master seal {MASTER}")
    files = sorted(INVITES.glob("*.json"))
    for file in files:
        inv = json.loads(file.read_text())
        slug = inv["slug"]
        ways = inv.get("colorways") or {}
        if slug == "bridal-shower":
            for key, way in ways.items():
                monogram_seal(hex_rgb(way["seal"]), "N", OUT / f"{slug}-{key}-seal.webp")
                print("bridal", key)
            continue
        if slug == "first-birthday":
            src = OUT / "first-birthday-terracotta-seal.webp"
            for key, way in ways.items():
                if key == "terracotta":
                    continue
                tint_seal(src, OUT / f"{slug}-{key}-seal.webp", hex_rgb(way["seal"]))
                print("birthday tint", key)
            continue
        if slug == "baptism":
            src = OUT / "baptism-dusty-seal.webp"
            for key, way in ways.items():
                if key in {"dusty", "blue", "pink", "silver", "ink"}:
                    continue
                tint_seal(src, OUT / f"{slug}-{key}-seal.webp", hex_rgb(way["seal"]))
                print("baptism tint", key)
            continue
        if slug in MOTIF_SLUGS:
            continue
        text = seal_text(inv)
        for key, way in ways.items():
            monogram_seal(hex_rgb(way["seal"]), text, OUT / f"{slug}-{key}-seal.webp")
            print(slug, key, text)


if __name__ == "__main__":
    main()
