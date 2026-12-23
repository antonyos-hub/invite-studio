#!/usr/bin/env python3
"""Photographic surfaces, real wax, stamps, and botanicals for the flagship four."""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path("/workspace")
SRC = Path("/tmp/photo-src")
OUT = ROOT / "public" / "stationery"
ART = ROOT / "public" / "art" / "photo"
OUT.mkdir(parents=True, exist_ok=True)
ART.mkdir(parents=True, exist_ok=True)

FLAGSHIP = {
    "baptism": {
        "surface": SRC / "linen-flat.jpg",
        "surface_box": (0.04, 0.06, 0.96, 0.94),
        "grade": (1.04, 1.02, 1.06),
        "seal_src": SRC / "flatlay2-hi.jpg",
        "seal_crop": (0.28, 0.32, 0.78, 0.70),
        "seal_rect": (0.12, 0.10, 0.78, 0.80),
        "sprig_src": SRC / "hydrangea2.jpg",
        "sprig_mode": "dark",
        "paper": SRC / "recycled-paper.jpg",
        "paper_box": (0.04, 0.42, 0.96, 0.98),
    },
    "wedding": {
        "surface": SRC / "walnut2.jpg",
        "surface_box": (0.04, 0.06, 0.96, 0.94),
        "grade": (0.40, 0.32, 0.26),
        "seal_src": SRC / "flatlay3-hi.jpg",
        "seal_crop": (0.22, 0.10, 0.40, 0.26),
        "seal_rect": (0.18, 0.12, 0.70, 0.78),
        "sprig_src": SRC / "flatlay3-hi.jpg",
        "sprig_crop": (0.30, 0.78, 0.52, 0.99),
        "sprig_mode": "fern",
        "paper": SRC / "beige-paper.jpg",
        "paper_box": (0.02, 0.02, 0.98, 0.98),
    },
    "graduation": {
        "surface": SRC / "marble.jpg",
        "surface_box": (0.04, 0.04, 0.96, 0.96),
        "grade": (1.0, 1.0, 1.02),
        "seal_src": SRC / "flatlay3-hi.jpg",
        "seal_crop": (0.64, 0.12, 0.82, 0.28),
        "seal_rect": (0.16, 0.18, 0.62, 0.70),
        "sprig_src": SRC / "flatlay3-hi.jpg",
        "sprig_crop": (0.28, 0.50, 0.46, 0.66),
        "sprig_mode": "forgetmenot",
        "paper": SRC / "recycled-paper.jpg",
        "paper_box": (0.04, 0.42, 0.96, 0.98),
    },
    "quinceanera": {
        "surface": SRC / "velvet-rose.jpg",
        "surface_box": (0.02, 0.04, 0.98, 0.92),
        "grade": (1.04, 0.96, 0.98),
        "seal_src": SRC / "flatlay3-hi.jpg",
        "seal_crop": (0.62, 0.32, 0.80, 0.48),
        "seal_rect": (0.12, 0.16, 0.62, 0.70),
        "sprig_src": SRC / "flatlay3-hi.jpg",
        "sprig_crop": (0.74, 0.30, 0.92, 0.48),
        "sprig_mode": "dried",
        "paper": SRC / "beige-paper.jpg",
        "paper_box": (0.02, 0.02, 0.98, 0.98),
    },
}


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def cover_crop(im, box, size=(900, 1400)):
    w, h = im.size
    l, t, r, b = box
    cropped = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    return ImageOps.fit(cropped, size, method=Image.Resampling.LANCZOS, centering=(0.48, 0.42))


def grade_surface(im, grade):
    arr = np.asarray(im).astype(np.float32)
    arr *= np.array(grade, np.float32)
    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    # natural top-left light, slightly uneven
    light = 1.08 - 0.22 * ((xx / w) * 0.62 + (yy / h) * 0.48)
    arr *= light[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


def grab(im, rect):
    arr = cv2.cvtColor(np.array(im.convert("RGB")), cv2.COLOR_RGB2BGR)
    h, w = arr.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    x, y, rw, rh = rect
    if max(rect) <= 1:
        x, y, rw, rh = int(x * w), int(y * h), int(rw * w), int(rh * h)
    cv2.grabCut(arr, mask, (x, y, rw, rh), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    keep = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype("uint8")
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, k)
    keep = cv2.GaussianBlur(keep, (3, 3), 0)
    rgba = cv2.cvtColor(arr, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = keep
    return Image.fromarray(rgba)


def trim(im, pad=6, max_w=520):
    alpha = im.split()[-1].point(lambda v: 255 if v > 18 else 0)
    bbox = alpha.getbbox()
    if bbox:
        l, t, r, b = bbox
        im = im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))
    if im.width > max_w:
        h = int(im.height * max_w / im.width)
        im = im.resize((max_w, h), Image.Resampling.LANCZOS)
    return im


def isolate_seal(path, crop, rect):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    l, t, r, b = crop
    cut = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    seal = trim(grab(cut, rect), pad=8, max_w=420)
    # soft contact shadow baked under the photographed wax
    shadow = Image.new("RGBA", (seal.width + 24, seal.height + 28), (0, 0, 0, 0))
    blob = seal.split()[-1].point(lambda v: int(v * 0.42))
    shade = Image.new("RGBA", seal.size, (42, 28, 16, 0))
    shade.putalpha(blob)
    shade = shade.filter(ImageFilter.GaussianBlur(7))
    shadow.paste(shade, (10, 14), shade)
    shadow.paste(seal, (6, 4), seal)
    return shadow


def tint_seal(seal, target):
    arr = np.asarray(seal).astype(np.float32)
    rgb, alpha = arr[..., :3], arr[..., 3]
    lum = rgb.mean(axis=2, keepdims=True) / 255.0
    target = np.array(target, np.float32)
    spec = np.clip((lum - 0.78) / 0.22, 0, 1)
    # Keep the photographed relief; shift only the wax hue.
    colored = target * (0.42 + 0.92 * lum)
    colored = colored * (1 - spec * 0.45) + np.array([255, 248, 236], np.float32) * (spec * 0.45)
    out = np.dstack([colored, alpha])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")


def drop_pale_fringe(im, lum_cut=188, sat_cut=28):
    arr = np.asarray(im).astype(np.float32)
    rgb, alpha = arr[..., :3], arr[..., 3]
    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    fringe = (alpha > 8) & (lum > lum_cut) & (sat < sat_cut)
    alpha = np.where(fringe, 0, alpha)
    arr[..., 3] = alpha
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def matte_on_paper(path, crop, keep_fn, max_w=420):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    l, t, r, b = crop
    cut = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    arr = np.asarray(cut).astype(np.float32)
    keep = keep_fn(arr).astype(np.uint8) * 255
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, k)
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, k)
    keep = cv2.GaussianBlur(keep, (3, 3), 0)
    rgba = np.dstack([arr, keep])
    return trim(Image.fromarray(rgba.astype(np.uint8), "RGBA"), pad=8, max_w=max_w)


def isolate_hydrangea(path):
    im = Image.open(path).convert("RGB")
    # grab the bloom, then drop leftover dark background
    cut = im.crop((int(im.width * 0.18), int(im.height * 0.08), int(im.width * 0.86), int(im.height * 0.92)))
    grabbed = grab(cut, (0.08, 0.06, 0.84, 0.86))
    arr = np.asarray(grabbed).astype(np.float32)
    blue, green, red, alpha = arr[..., 2], arr[..., 1], arr[..., 0], arr[..., 3]
    keep = (alpha > 20) & (blue > 78) & (blue > red + 8)
    alpha = np.where(keep, alpha, 0)
    alpha = alpha.astype(np.uint8)
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    arr[..., 3] = alpha
    return trim(Image.fromarray(arr.astype(np.uint8), "RGBA"), pad=8, max_w=480)


def isolate_fern(path, crop):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    l, t, r, b = crop
    cut = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    grabbed = grab(cut, (0.02, 0.02, 0.78, 0.96))
    arr = np.asarray(grabbed).astype(np.float32)
    green, red, blue, alpha = arr[..., 1], arr[..., 0], arr[..., 2], arr[..., 3]
    keep = (alpha > 16) & (green > red + 4) & (green > blue) & (green < 175)
    alpha = np.where(keep, np.maximum(alpha, 180), 0)
    alpha = cv2.GaussianBlur(alpha.astype(np.uint8), (3, 3), 0)
    arr[..., 3] = alpha
    return trim(Image.fromarray(arr.astype(np.uint8), "RGBA"), pad=6, max_w=420)


def isolate_botanical(path, crop, keep_fn):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    l, t, r, b = crop
    cut = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    grabbed = grab(cut, (0.04, 0.04, 0.92, 0.92))
    arr = np.asarray(grabbed).astype(np.float32)
    alpha = arr[..., 3]
    keep = keep_fn(arr) & (alpha > 16)
    alpha = np.where(keep, np.maximum(alpha, 190), 0)
    alpha = cv2.GaussianBlur(alpha.astype(np.uint8), (3, 3), 0)
    arr[..., 3] = alpha
    return trim(Image.fromarray(arr.astype(np.uint8), "RGBA"), pad=6, max_w=420)


def make_stamp():
    im = Image.open(SRC / "franklin.jpg").convert("RGBA")
    arr = np.asarray(im).astype(np.float32)
    # drop the pale surround, keep the printed stamp
    lum = arr[..., :3].mean(axis=2)
    mask = (lum < 232).astype(np.uint8) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    mask = cv2.GaussianBlur(mask, (3, 3), 0)
    arr[..., 3] = mask
    stamp = trim(Image.fromarray(arr.astype(np.uint8), "RGBA"), pad=2, max_w=180)
    stamp = ImageEnhance.Contrast(stamp).enhance(1.06)
    stamp.save(OUT / "franklin-stamp.png", "PNG", optimize=True)
    return stamp


def tint_paper(src, box, rgb, path):
    im = Image.open(src).convert("RGB")
    w, h = im.size
    l, t, r, b = box
    cut = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    cut = ImageOps.fit(cut, (720, 500), method=Image.Resampling.LANCZOS)
    arr = np.asarray(cut).astype(np.float32)
    lum = arr.mean(axis=2, keepdims=True) / 255.0
    base = np.array(rgb, np.float32)
    dark = float(base.mean()) < 70
    # keep photographic fiber, shift toward the colorway
    if dark:
        tinted = base * (0.72 + 0.55 * lum) + (lum - 0.55) * 38
    else:
        tinted = base * (0.62 + 0.48 * lum)
    fleck = np.clip((0.62 - lum) * 1.2, 0, 1)
    tinted = tinted * (1 - fleck * (0.18 if dark else 0.28))
    Image.fromarray(np.clip(tinted, 0, 255).astype(np.uint8), "RGB").save(path, "JPEG", quality=78, optimize=True)


def card_paper():
    im = Image.open(SRC / "recycled-paper.jpg").convert("RGB")
    w, h = im.size
    cut = im.crop((int(0.06 * w), int(0.46 * h), int(0.94 * w), int(0.98 * h)))
    cut = ImageOps.fit(cut, (900, 1200), method=Image.Resampling.LANCZOS)
    cut = ImageEnhance.Color(cut).enhance(0.35)
    cut = ImageEnhance.Brightness(cut).enhance(1.12)
    cut.save(OUT / "flagship-card.jpg", "JPEG", quality=80, optimize=True)


def main():
    make_stamp()
    card_paper()
    for slug, spec in FLAGSHIP.items():
        surface = Image.open(spec["surface"]).convert("RGB")
        surface = grade_surface(cover_crop(surface, spec["surface_box"]), spec["grade"])
        surface.save(OUT / f"{slug}-surface.jpg", "JPEG", quality=80, optimize=True)

        seal = isolate_seal(spec["seal_src"], spec["seal_crop"], spec["seal_rect"])
        if slug == "wedding":
            seal = drop_pale_fringe(seal, lum_cut=176, sat_cut=36)
            seal = trim(seal, pad=4, max_w=440)
        seal.save(OUT / f"{slug}-photo-seal.png", "PNG", optimize=True)

        if spec["sprig_mode"] == "dark":
            sprig = isolate_hydrangea(spec["sprig_src"])
        elif spec["sprig_mode"] == "fern":
            sprig = matte_on_paper(
                spec["sprig_src"],
                spec["sprig_crop"],
                lambda a: (a[..., 1] > a[..., 0] + 2)
                & (a[..., 1] > a[..., 2] - 4)
                & (a.mean(axis=2) < 168)
                & (a.mean(axis=2) > 28),
            )
        elif spec["sprig_mode"] == "forgetmenot":
            sprig = matte_on_paper(
                spec["sprig_src"],
                spec["sprig_crop"],
                lambda a: (a.mean(axis=2) < 150) & (a[..., 0] < 140) & (a[..., 2] < 150),
            )
        else:
            sprig = matte_on_paper(
                spec["sprig_src"],
                spec["sprig_crop"],
                lambda a: (a.mean(axis=2) < 145) & (a[..., 1] < 130) & (a[..., 0] < 120),
            )
        sprig.save(ART / f"{slug}-sprig.png", "PNG", optimize=True)

        inv = json.loads((ROOT / "invites" / f"{slug}.json").read_text())
        default = inv.get("defaultColor")
        for key, way in (inv.get("colorways") or {}).items():
            tint_paper(spec["paper"], spec["paper_box"], hex_rgb(way["paper"]), OUT / f"{slug}-{key}-paper.jpg")
            if key == default:
                seal.save(OUT / f"{slug}-{key}-seal.png", "PNG", optimize=True)
            else:
                tint_seal(seal, hex_rgb(way["seal"])).save(OUT / f"{slug}-{key}-seal.png", "PNG", optimize=True)
        print(slug, "ready", seal.size, sprig.size)


if __name__ == "__main__":
    main()
