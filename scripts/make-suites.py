#!/usr/bin/env python3
"""Unique stationery for the seven flagship suites: wax, paper, liners, scenes."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path("/workspace/public/stationery")
ART = Path("/workspace/public/art/premium")
OUT.mkdir(parents=True, exist_ok=True)
ART.mkdir(parents=True, exist_ok=True)
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def wax_base(rgb, seed, size=320):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size]
    cx = cy = size / 2
    ang = np.arctan2(yy - cy, xx - cx)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    wobble = 9 * np.sin(ang * 3 + seed) + 5 * np.sin(ang * 7 + 1.4) + 3 * np.sin(ang * 11)
    radius = 112 + wobble * 0.7
    mask = dist <= radius
    dome = np.clip(1 - (dist / np.maximum(radius, 1)) ** 2, 0, 1)
    rim = np.clip(1 - np.abs(dist - radius) / 18, 0, 1)
    height = dome * 0.7 + rim * 0.3 + rng.normal(0, 0.012, dist.shape)
    gy, gx = np.gradient(height)
    nx, ny, nz = -gx * 20, -gy * 20, np.ones_like(height)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz)
    ndot = np.clip((nx * -0.42 + ny * -0.52 + nz * 0.74) / norm, 0, 1)
    spec = ndot ** 26
    base = np.array(rgb, np.float32)
    color = base * (0.4 + 0.6 * ndot)[..., None] + spec[..., None] * 78
    color *= (0.76 + 0.24 * dome)[..., None]
    img = Image.fromarray(np.clip(color, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    alpha = Image.fromarray((mask * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.7))
    img.putalpha(alpha)
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse((52, 64, 274, 286), fill=(36, 24, 16, 78))
    shadow = shadow.filter(ImageFilter.GaussianBlur(11))
    return Image.alpha_composite(shadow, img), rgb


def stamp_mark(img, rgb, draw_fn):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    deep = tuple(max(0, int(c * 0.42)) for c in rgb) + (230,)
    hi = tuple(min(255, int(c + 78)) for c in rgb) + (200,)
    draw_fn(draw, deep, hi)
    return Image.alpha_composite(img, overlay)


def save_webp(img, path):
    img.save(path, "WEBP", quality=86, method=4)


def seal_moon(path):
    img, rgb = wax_base(hex_rgb("#C4A15A"), 21)

    def mark(draw, deep, hi):
        draw.ellipse((108, 96, 214, 214), outline=hi, width=3)
        draw.ellipse((108, 98, 214, 216), outline=deep, width=7)
        draw.ellipse((138, 92, 232, 196), fill=tuple(rgb) + (255,))
        draw.arc((96, 188, 168, 246), 200, 340, fill=deep, width=4)
        draw.ellipse((148, 214, 160, 226), fill=deep)

    save_webp(stamp_mark(img, rgb, mark), path)


def seal_one(path):
    img, rgb = wax_base(hex_rgb("#D4A017"), 34)
    font = ImageFont.truetype(SANS, 132)

    def mark(draw, deep, hi):
        draw.text((128, 78), "1", font=font, fill=hi)
        draw.text((124, 84), "1", font=font, fill=deep)
        draw.ellipse((214, 86, 236, 108), outline=deep, width=3)
        draw.line((225, 108, 225, 128), fill=deep, width=2)

    save_webp(stamp_mark(img, rgb, mark), path)


def seal_peony(path):
    img, rgb = wax_base(hex_rgb("#C4847A"), 48)

    def mark(draw, deep, hi):
        cx, cy = 160, 158
        for i in range(6):
            ang = i * 60
            dx = int(28 * np.cos(np.radians(ang)))
            dy = int(28 * np.sin(np.radians(ang)))
            draw.ellipse((cx + dx - 22, cy + dy - 16, cx + dx + 22, cy + dy + 16), outline=deep, width=3)
        draw.ellipse((cx - 12, cy - 12, cx + 12, cy + 12), fill=deep)
        draw.arc((118, 196, 202, 236), 200, 340, fill=hi, width=3)

    save_webp(stamp_mark(img, rgb, mark), path)


def seal_tiara(path):
    img, rgb = wax_base(hex_rgb("#9B1B4A"), 55)
    gold = (232, 196, 112, 235)
    deep = (92, 16, 42, 230)

    def mark(draw, _deep, _hi):
        draw.polygon([(78, 188), (102, 118), (128, 168), (160, 96), (192, 168), (218, 118), (242, 188)], outline=gold)
        draw.line([(78, 188), (242, 188)], fill=gold, width=5)
        draw.ellipse((150, 84, 170, 104), fill=gold)
        draw.ellipse((96, 108, 110, 122), fill=gold)
        draw.ellipse((210, 108, 224, 122), fill=gold)
        draw.arc((92, 196, 228, 236), 10, 170, fill=deep, width=3)

    save_webp(stamp_mark(img, rgb, mark), path)


def seal_gold_laurel(path):
    img, rgb = wax_base(hex_rgb("#C6A24A"), 67)
    font = ImageFont.truetype(SERIF, 54)

    def mark(draw, deep, hi):
        draw.arc((78, 78, 242, 242), 200, 340, fill=deep, width=5)
        draw.arc((78, 78, 242, 242), 20, 160, fill=deep, width=5)
        draw.text((112, 128), "A J", font=font, fill=hi)
        draw.text((110, 130), "A J", font=font, fill=deep)

    save_webp(stamp_mark(img, rgb, mark), path)


def paper(rgb, path, seed, weave=18):
    rng = np.random.default_rng(seed)
    w, h = 720, 520
    noise = rng.normal(0, 7, (h, w))
    yy, xx = np.mgrid[0:h, 0:w]
    fiber = 6 * np.sin(xx / weave) + 4 * np.sin(yy / (weave * 0.7) + 0.6)
    base = np.zeros((h, w, 3), np.float32)
    base[:] = np.array(rgb, np.float32)
    base += noise[..., None] + fiber[..., None]
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")
    img = img.filter(ImageFilter.GaussianBlur(0.4))
    save_webp(img, path)


def linen(rgb, path, seed):
    rng = np.random.default_rng(seed)
    w, h = 780, 1180
    yy, xx = np.mgrid[0:h, 0:w]
    weave = 10 * np.sin(xx / 2.2) + 10 * np.sin(yy / 2.4)
    noise = rng.normal(0, 6, (h, w))
    base = np.zeros((h, w, 3), np.float32)
    base[:] = np.array(rgb, np.float32)
    base += (weave + noise)[..., None]
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")
    save_webp(img.filter(ImageFilter.GaussianBlur(0.3)), path)


def watercolor(path):
    rng = np.random.default_rng(9)
    w, h = 780, 1180
    img = Image.new("RGB", (w, h), (244, 236, 214))
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    blobs = [
        ((40, 80, 420, 460), (168, 184, 142, 70)),
        ((300, 200, 760, 700), (214, 186, 112, 55)),
        ((-40, 620, 380, 1120), (186, 198, 160, 60)),
        ((420, 740, 820, 1200), (232, 214, 168, 50)),
    ]
    for box, color in blobs:
        draw.ellipse(box, fill=color)
    overlay = overlay.filter(ImageFilter.GaussianBlur(28))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    noise = rng.normal(0, 4, (h, w, 1))
    arr = np.clip(np.asarray(img).astype(np.float32) + noise, 0, 255).astype(np.uint8)
    save_webp(Image.fromarray(arr, "RGB"), path)


def confetti(path):
    rng = np.random.default_rng(12)
    w, h = 780, 1180
    img = Image.new("RGB", (w, h), (247, 236, 214))
    draw = ImageDraw.Draw(img)
    colors = [(196, 92, 74), (212, 160, 42), (232, 196, 168), (168, 78, 62), (244, 220, 170)]
    for _ in range(220):
        x, y = int(rng.integers(0, w)), int(rng.integers(0, h))
        c = colors[int(rng.integers(0, len(colors)))]
        if rng.random() > 0.5:
            draw.ellipse((x, y, x + 7, y + 7), fill=c)
        else:
            draw.rectangle((x, y, x + 9, y + 4), fill=c)
    save_webp(img, path)


def silk(path):
    w, h = 780, 1180
    yy, xx = np.mgrid[0:h, 0:w]
    wave = 18 * np.sin(xx / 46 + yy / 90) + 10 * np.sin(yy / 28)
    base = np.zeros((h, w, 3), np.float32)
    base[:] = (236, 214, 196)
    base += wave[..., None]
    base[..., 0] += 8
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB")
    save_webp(img.filter(ImageFilter.GaussianBlur(0.6)), path)


def fuchsia_damask(path):
    src = Image.open(OUT / "quinceanera-surface.webp").convert("RGB")
    arr = np.asarray(src).astype(np.float32)
    # Shift blush damask into deep fuchsia jewel paper.
    lum = arr.mean(axis=2, keepdims=True) / 255
    jewel = np.zeros_like(arr)
    jewel[..., 0] = 92 + lum[..., 0] * 70
    jewel[..., 1] = 18 + lum[..., 0] * 28
    jewel[..., 2] = 52 + lum[..., 0] * 40
    save_webp(Image.fromarray(np.clip(jewel, 0, 255).astype(np.uint8), "RGB"), path)


def black_marble(path):
    src = Image.open(OUT / "graduation-surface.webp").convert("RGB")
    arr = np.asarray(src).astype(np.float32)
    lum = arr.mean(axis=2, keepdims=True) / 255
    dark = np.zeros_like(arr)
    dark[..., 0] = 12 + (1 - lum[..., 0]) * 28
    dark[..., 1] = 11 + (1 - lum[..., 0]) * 24
    dark[..., 2] = 10 + (1 - lum[..., 0]) * 22
    # keep pale veins as faint gold-gray
    vein = np.clip((lum - 0.72) * 3, 0, 1)
    dark[..., 0] += vein[..., 0] * 70
    dark[..., 1] += vein[..., 0] * 58
    dark[..., 2] += vein[..., 0] * 36
    save_webp(Image.fromarray(np.clip(dark, 0, 255).astype(np.uint8), "RGB"), path)


def liner(path, fill, motif, seed):
    rng = np.random.default_rng(seed)
    w = h = 240
    img = Image.new("RGB", (w, h), fill)
    draw = ImageDraw.Draw(img)
    ink = tuple(max(0, c - 48) for c in fill)
    if motif == "moon":
        for y in range(18, h, 56):
            for x in range(16, w, 56):
                draw.arc((x, y, x + 22, y + 22), 40, 300, fill=ink, width=2)
    elif motif == "confetti":
        colors = [(196, 92, 74), (212, 160, 42), (168, 78, 62)]
        for _ in range(40):
            x, y = int(rng.integers(4, w - 8)), int(rng.integers(4, h - 8))
            draw.ellipse((x, y, x + 5, y + 5), fill=colors[int(rng.integers(0, 3))])
    elif motif == "deco":
        for i in range(0, w, 28):
            draw.line((i, 0, i, h), fill=ink, width=1)
            draw.line((0, i, w, i), fill=ink, width=1)
        draw.rectangle((8, 8, w - 9, h - 9), outline=ink, width=2)
    elif motif == "petal":
        for y in range(12, h, 48):
            for x in range(12, w, 48):
                draw.ellipse((x, y, x + 16, y + 10), outline=ink, width=1)
    elif motif == "jewel":
        for y in range(10, h, 36):
            for x in range(10, w, 36):
                draw.polygon([(x + 10, y), (x + 20, y + 10), (x + 10, y + 20), (x, y + 10)], outline=ink)
    elif motif == "navy":
        draw.rectangle((6, 6, w - 7, h - 7), outline=ink, width=2)
        for i in range(16, w, 20):
            draw.line((i, 10, i, h - 10), fill=ink, width=1)
    elif motif == "toile":
        for y in range(8, h, 40):
            for x in range(8, w, 40):
                draw.ellipse((x, y, x + 14, y + 18), outline=ink, width=1)
                draw.line((x + 7, y + 18, x + 7, y + 28), fill=ink, width=1)
    save_webp(img, path)


def portrait(path):
    w, h = 640, 800
    img = Image.new("RGB", (w, h), (247, 232, 210))
    draw = ImageDraw.Draw(img)
    draw.ellipse((150, 90, 490, 470), fill=(232, 196, 168))
    draw.ellipse((210, 210, 270, 270), fill=(92, 58, 48))
    draw.ellipse((370, 210, 430, 270), fill=(92, 58, 48))
    draw.arc((250, 280, 390, 390), 20, 160, fill=(168, 78, 62), width=6)
    draw.ellipse((70, 430, 570, 860), fill=(196, 92, 74))
    draw.rectangle((0, 0, w, 18), fill=(212, 160, 42))
    draw.rectangle((0, h - 18, w, h), fill=(212, 160, 42))
    save_webp(img.filter(ImageFilter.GaussianBlur(0.4)), path)


def main():
    seal_moon(OUT / "baby-shower-sage-seal.webp")
    seal_one(OUT / "first-birthday-terracotta-seal.webp")
    seal_peony(OUT / "bridal-shower-champagne-seal.webp")
    seal_tiara(OUT / "quinceanera-fuchsia-seal.webp")
    seal_gold_laurel(OUT / "wedding-noir-seal.webp")

    paper(hex_rgb("#A8BCCB"), OUT / "baptism-dusty-paper.webp", 3, 14)
    paper(hex_rgb("#C9D4BE"), OUT / "baby-shower-sage-paper.webp", 5, 16)
    paper(hex_rgb("#E4B7A8"), OUT / "first-birthday-terracotta-paper.webp", 7, 20)
    paper(hex_rgb("#E7D3B0"), OUT / "bridal-shower-champagne-paper.webp", 8, 12)
    paper(hex_rgb("#9B1B4A"), OUT / "quinceanera-fuchsia-paper.webp", 11, 15)
    paper(hex_rgb("#1C2A40"), OUT / "graduation-navy-paper.webp", 13, 11)
    paper(hex_rgb("#141210"), OUT / "wedding-noir-paper.webp", 15, 10)

    linen(hex_rgb("#C5D2DE"), OUT / "baptism-surface.webp", 4)
    watercolor(OUT / "baby-shower-surface.webp")
    confetti(OUT / "first-birthday-surface.webp")
    silk(OUT / "bridal-shower-surface.webp")
    fuchsia_damask(OUT / "quinceanera-surface.webp")
    black_marble(OUT / "wedding-surface.webp")

    liner(ART / "liner-baby.webp", (244, 236, 214), "moon", 2)
    liner(ART / "liner-birthday.webp", (255, 244, 220), "confetti", 3)
    liner(ART / "liner-wedding.webp", (28, 24, 18), "deco", 4)
    liner(ART / "liner-bridal.webp", (255, 246, 240), "petal", 5)
    liner(ART / "liner-quince.webp", (122, 24, 62), "jewel", 6)
    liner(ART / "liner-graduation.webp", (28, 42, 64), "navy", 7)
    liner(ART / "liner-baptism.webp", (232, 238, 244), "toile", 8)
    portrait(ART / "birthday-portrait.webp")
    print("suites ready")


if __name__ == "__main__":
    main()
