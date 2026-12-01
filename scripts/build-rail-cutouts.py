#!/usr/bin/env python3
"""Judith Buti — 3D rail asset builder (32 files: 8 garments x 4 views).

Source: generated ghost-mannequin renders in ../media-output (one PNG per view).
Output: public/images/rail/gN-{front,side,back,wear}.webp + PNG masters.

Contract enforced here:
  front/back 700x980 RGBA, < 55 KB · side 320x980 RGBA, < 35 KB
  wear 1000x1250, < 75 KB · transparent canvas, no white fringe
  one physical hanger for every garment, chrome hook apex at (50%, 18 px)
"""

import json
import sys

import numpy as np
from PIL import Image

ROOT = __import__("pathlib").Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "rail"
MASTER = OUT / "master"
SRC = ROOT.parent / "media-output"
HANGER_SRC = ROOT / "scripts" / "assets-hanger-front.png"

CANVAS = {"front": (700, 980), "back": (700, 980), "side": (320, 980)}
WEAR_SIZE = (1000, 1250)
APEX_Y = 18
HANGER_BAR_W = {"front": 300, "back": 300, "side": 300}
SIDE_SQUASH = 0.26
GARMENT_GAP = 40  # garment shoulder line sits this far above the bar bottom


def load_rgb(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0


def dilate(mask, r=1):
    out = mask.copy()
    for _ in range(r):
        cur = out
        nb = cur.copy()
        nb[1:, :] |= cur[:-1, :]
        nb[:-1, :] |= cur[1:, :]
        nb[:, 1:] |= cur[:, :-1]
        nb[:, :-1] |= cur[:, 1:]
        out = nb
    return out


def background_mask(rgb, tol=0.022):
    """Flood the flat studio backdrop from the border (quarter-res fill)."""
    h, w, _ = rgb.shape
    sw, sh = max(w // 4, 2), max(h // 4, 2)
    small = (
        np.asarray(
            Image.fromarray((rgb * 255).astype(np.uint8), "RGB").resize(
                (sw, sh), Image.BILINEAR
            ),
            dtype=np.float32,
        )
        / 255.0
    )
    corner = np.concatenate(
        [small[:3, :3].reshape(-1, 3), small[:3, -3:].reshape(-1, 3)]
    ).mean(axis=0)
    seed = np.abs(small - corner).max(axis=2) < tol
    bg = np.zeros_like(seed)
    bg[0, :] = seed[0, :]
    bg[-1, :] = seed[-1, :]
    bg[:, 0] = seed[:, 0]
    bg[:, -1] = seed[:, -1]
    while True:
        nb = bg.copy()
        nb[1:, :] |= bg[:-1, :]
        nb[:-1, :] |= bg[1:, :]
        nb[:, 1:] |= bg[:, :-1]
        nb[:, :-1] |= bg[:, 1:]
        nb &= seed
        if np.array_equal(nb, bg):
            break
        bg = nb
    bg_full = (
        np.asarray(
            Image.fromarray((bg * 255).astype(np.uint8), "L").resize(
                (w, h), Image.NEAREST
            )
        )
        > 127
    )
    seed_full = np.abs(rgb - corner).max(axis=2) < tol * 0.8
    for _ in range(8):
        nb = bg_full.copy()
        nb[1:, :] |= bg_full[:-1, :]
        nb[:-1, :] |= bg_full[1:, :]
        nb[:, 1:] |= bg_full[:, :-1]
        nb[:, :-1] |= bg_full[:, 1:]
        bg_full = nb & (seed_full | bg_full)
    return bg_full, corner


def clean_edge(rgb, alpha, bg_mask, band_px=4, white=0.80):
    """Repaint near-white pixels hugging the silhouette with real cloth colour."""
    h, w, _ = rgb.shape
    band = dilate(bg_mask, band_px) & ~bg_mask
    solid = alpha >= 0.99
    out = rgb.copy()
    ys, xs = np.where(band & (rgb.min(axis=2) > white))
    for y, x in zip(ys, xs):
        y0, y1 = max(y - 3, 0), min(y + 4, h)
        x0, x1 = max(x - 3, 0), min(x + 4, w)
        sub = rgb[y0:y1, x0:x1]
        ok = solid[y0:y1, x0:x1] & (sub.min(axis=2) < 0.75)
        if ok.any():
            out[y, x] = sub[ok].mean(axis=0)
    return out


def defringe(rgb, alpha, radius=2):
    h, w, _ = rgb.shape
    solid = alpha >= 0.99
    out = rgb.copy()
    ys, xs = np.where((alpha > 0.01) & ~solid)
    for y, x in zip(ys, xs):
        for r in range(1, radius + 2):
            y0, y1 = max(y - r, 0), min(y + r + 1, h)
            x0, x1 = max(x - r, 0), min(x + r + 1, w)
            win = solid[y0:y1, x0:x1]
            if win.any():
                out[y, x] = rgb[y0:y1, x0:x1][win].mean(axis=0)
                break
    return out


def matte(path, despill=True):
    rgb = load_rgb(path)
    bg_mask, backdrop = background_mask(rgb)
    alpha = np.where(bg_mask, 0.0, 1.0).astype(np.float32)
    dev = np.abs(rgb - backdrop).max(axis=2)
    band = dilate(bg_mask, 2) & ~bg_mask
    alpha[band] = np.minimum(alpha[band], np.maximum(np.clip((dev - 0.004) / 0.030, 0, 1)[band], 0.55))
    keep = dilate(alpha > 0.55, 3)
    keep = dilate(keep, 3)
    alpha[~keep] = 0.0
    if despill:
        a = alpha[..., None]
        safe = np.where(a < 0.02, 1.0, a)
        rgb = np.where(a < 0.02, rgb, (rgb - backdrop * (1 - safe)) / safe)
        rgb = np.clip(rgb, 0, 1)
        rgb = clean_edge(rgb, alpha, bg_mask)
        rgb = defringe(rgb, alpha)
    return np.dstack([rgb, alpha])


def trim(rgba, pad=2, thr=0.06):
    a = rgba[..., 3]
    ys, xs = np.where(a > thr)
    if len(xs) == 0:
        raise RuntimeError("empty alpha")
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, a.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, a.shape[1])
    return rgba[y0:y1, x0:x1]


_HANGER = None


def hanger_strip():
    global _HANGER
    if _HANGER is None:
        _HANGER = trim(matte(HANGER_SRC), pad=0)
    return _HANGER


def place_hanger(canvas_w, view, apex_y=APEX_Y):
    """Return (RGBA image, stem_x, bar_bottom_y) for one canvas width.

    The same photographed hanger is used everywhere; the 90-degree view is the
    same hanger squashed to its true edge-on width so the vertical geometry of
    front, back and side stays identical.
    """
    strip = hanger_strip()
    bh, bw = strip.shape[:2]
    scale = HANGER_BAR_W[view] / bw
    if view == "side":
        tw = max(int(round(bw * scale * SIDE_SQUASH)), 8)
    else:
        tw = int(round(bw * scale))
    th = int(round(bh * scale))
    img = Image.fromarray((strip * 255).astype(np.uint8), "RGBA").resize(
        (tw, th), Image.LANCZOS
    )
    a = np.asarray(img)[..., 3]
    rows = np.where(a.max(axis=1) > 40)[0]
    top = rows.min()
    bottom = rows.max()
    # Hook axis: centroid of the chrome stem in the first fifth of the hanger.
    head = a[top : top + max(th // 5, 4)] > 40
    cols = np.where(head.any(axis=0))[0]
    stem_x = (cols.min() + cols.max()) / 2 if len(cols) else tw / 2
    x = int(round(canvas_w / 2 - stem_x))
    y = apex_y - int(top)
    return img, x, y, bottom - top + y


def _srgb_to_lab(rgb):
    c = np.asarray(rgb, dtype=np.float64)
    lin = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array(
        [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]
    )
    xyz = lin @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def _lab_to_srgb(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    fy = (L + 16) / 116
    fx = fy + a / 500
    fz = fy - b / 200
    f = np.stack([fx, fy, fz], axis=-1)
    xyz = np.where(f**3 > 0.008856, f**3, (f - 16 / 116) / 7.787)
    xyz = xyz * np.array([0.95047, 1.0, 1.08883])
    m = np.array(
        [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]
    )
    lin = xyz @ m.T
    lin = np.clip(lin, 0, 1)
    return np.where(lin > 0.0031308, 1.055 * lin ** (1 / 2.4) - 0.055, 12.92 * lin)


def color_lock(rgb, alpha, anchors):
    """Rotate hue and rescale chroma of opaque fabric pixels to the reference.

    Luminance is left untouched: the studio relight required by the brief
    changes brightness legitimately, but hue and saturation must match the
    real garment.
    """
    if not anchors:
        return rgb
    lab = _srgb_to_lab(rgb)
    a, b = lab[..., 1].copy(), lab[..., 2].copy()
    C = np.hypot(a, b)
    out_a, out_b = a.copy(), b.copy()
    for an in anchors:
        c_lab = np.array(an["current_lab"], dtype=np.float64)
        t_lab = np.array(an["target_lab"], dtype=np.float64)
        Cc = float(np.hypot(c_lab[1], c_lab[2]))
        Ct = float(np.hypot(t_lab[1], t_lab[2]))
        if Cc < 10 or Ct < 10:
            continue
        dh = np.arctan2(t_lab[2], t_lab[1]) - np.arctan2(c_lab[2], c_lab[1])
        dC = Ct - Cc
        hue_c = np.arctan2(c_lab[2], c_lab[1])
        hue_p = np.arctan2(b, a)
        dhue = np.abs(np.angle(np.exp(1j * (hue_p - hue_c))))
        sel = (C > 0.55 * Cc) & (dhue < np.deg2rad(40))
        for other in anchors:
            if other is an:
                continue
            oc = np.array(other["current_lab"], dtype=np.float64)
            sel &= np.hypot(a - c_lab[1], b - c_lab[2]) <= np.hypot(a - oc[1], b - oc[2])
        strength = np.clip((C - 0.5 * Cc) / (0.75 * Cc), 0.0, 1.0) * sel
        newC = np.maximum(C + dC, 0.0)
        ang = hue_p + dh
        out_a = np.where(strength > 0, out_a * (1 - strength) + newC * np.cos(ang) * strength, out_a)
        out_b = np.where(strength > 0, out_b * (1 - strength) + newC * np.sin(ang) * strength, out_b)
    locked = np.stack([lab[..., 0], out_a, out_b], axis=-1)
    srgb = np.clip(_lab_to_srgb(locked), 0, 1)
    return np.where((alpha > 0.05)[..., None], srgb, rgb)


def compose(rgba, view, bottom_y, anchors=None):
    cw, ch = CANVAS[view]
    body = trim(rgba)
    if anchors and view != "wear":
        body = np.dstack([color_lock(body[..., :3], body[..., 3], anchors), body[..., 3]])
    bh, bw = body.shape[:2]
    hang_img, hx, hy, bar_bottom = place_hanger(cw, view)
    top_y = bar_bottom - GARMENT_GAP
    scale = (bottom_y - top_y) / bh
    max_w = cw - 24
    if bw * scale > max_w:
        scale = max_w / bw
    nw, nh = max(int(round(bw * scale)), 1), max(int(round(bh * scale)), 1)
    body_img = Image.fromarray((body * 255).astype(np.uint8), "RGBA").resize(
        (nw, nh), Image.LANCZOS
    )
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    canvas.alpha_composite(hang_img, (hx, hy))  # hanger sits behind the fabric
    canvas.alpha_composite(body_img, ((cw - nw) // 2, top_y))
    return canvas


def save_webp(img, path, budget_kb):
    for q in (85, 82, 80, 76, 72, 68, 64, 60, 56, 52, 48):
        tmp = path.with_suffix(".tmp.webp")
        img.save(tmp, "WEBP", quality=q, alpha_quality=100, method=6)
        if tmp.stat().st_size / 1024 <= budget_kb:
            tmp.replace(path)
            return q
    tmp.replace(path)
    return q


def main():
    plan = json.loads((ROOT / "scripts" / "rail-build-plan.json").read_text())
    anchor_path = ROOT / "scripts" / "rail-color-anchors.json"
    anchors_raw = json.loads(anchor_path.read_text()) if anchor_path.exists() else []
    by_id = {}
    for an in anchors_raw:
        by_id.setdefault(an["id"], []).append(an)
    MASTER.mkdir(parents=True, exist_ok=True)
    report = []
    for item in plan.values():
        gid = item["id"]
        anchors = by_id.get(gid, [])
        for view in ("front", "back", "side"):
            entry = item.get(view)
            if not entry:
                continue
            img = compose(matte(SRC / entry["file"]), view, entry["bottom"], anchors)
            img.save(MASTER / f"{gid}-{view}.png")
            q = save_webp(img, OUT / f"{gid}-{view}.webp", 35 if view == "side" else 55)
            report.append((gid, view, img.size, q))
        wear = item.get("wear")
        if wear:
            im = Image.open(SRC / wear["file"]).convert("RGB")
            tw, th = WEAR_SIZE
            tr = tw / th
            if im.width / im.height > tr:
                nw = int(round(im.height * tr))
                left = (im.width - nw) // 2
                im = im.crop((left, 0, left + nw, im.height))
            else:
                nh = int(round(im.width / tr))
                top = max((im.height - nh) // 2, 0)
                im = im.crop((0, top, im.width, top + nh))
            im = im.resize((tw, th), Image.LANCZOS)
            im.save(MASTER / f"{gid}-wear.png")
            q = save_webp(im, OUT / f"{gid}-wear.webp", 75)
            report.append((gid, "wear", im.size, q))

    for r in report:
        print(*r)
    bad = []
    for gid, view, size, _q in report:
        limit = 35 if view == "side" else (75 if view == "wear" else 55)
        kb = (OUT / f"{gid}-{view}.webp").stat().st_size / 1024
        if kb > limit:
            bad.append((gid, view, round(kb, 1)))
    print("OVER BUDGET:", bad if bad else "none")
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
