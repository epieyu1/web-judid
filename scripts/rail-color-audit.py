#!/usr/bin/env python3
"""Audit garment colour fidelity and emit LAB anchors for colour locking.

For every garment it compares the dominant fabric colour of the generated
asset against the same fabric in the original boutique photo, then writes
`rail-color-anchors.json` with target/current pairs plus the measured deltaE.
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT.parent
SRC = {
    "g1": "Judy Buti/10_C2NW1gyuUR4.jpg",
    "g2": "Judy Buti/01_C0nNeUdubOF.jpg",
    "g3": "Judy Buti/22_Cz7AepLONIO.jpg",
    "g4": "Judy Buti/07_CxloLB0uP2y.jpg",
    "g5": "Judy Buti/24_Czob7i_uJ9A.jpg",
    "g6": "Judy Buti/13_C2IIZGtuLLr.jpg",
    "g7": "Judy Buti/25_CzZTcpZuSWJ.jpg",
    "g8": "Judy Buti/23_Cz4bTqLOqZU.jpg",
    "g9": "Judy Buti/20_C1ZzpQ8OytH.jpg",
}


def to_lab(rgb):
    c = np.asarray(rgb, dtype=np.float64)
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array(
        [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]
    )
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[..., 1] - 16
    a = 500 * (f[..., 0] - f[..., 1])
    b = 200 * (f[..., 1] - f[..., 2])
    return np.stack([L, a, b], axis=-1)


def clusters(lab_px, rgb_px, k=3, min_share=0.07):
    if len(lab_px) == 0:
        return []
    L = lab_px[:, 0]
    q = np.stack(
        [np.clip((L // 12).astype(int), 0, 9), np.clip(((lab_px[:, 1] + 60) // 20).astype(int), 0, 5),
         np.clip(((lab_px[:, 2] + 60) // 20).astype(int), 0, 5)], axis=1
    )
    key = q[:, 0] * 36 + q[:, 1] * 6 + q[:, 2]
    vals, counts = np.unique(key, return_counts=True)
    order = np.argsort(counts)[::-1]
    out = []
    for o in order[:k]:
        share = counts[o] / len(lab_px)
        if share < min_share:
            continue
        sel = key == vals[o]
        out.append(
            {
                "lab": lab_px[sel].mean(axis=0),
                "rgb": rgb_px[sel].mean(axis=0),
                "share": float(share),
            }
        )
    return out


def fabric_pixels(rgb, alpha=None, min_l=12.0, max_l=97.0):
    flat = rgb.reshape(-1, 3)
    lab = to_lab(flat)
    keep = (lab[:, 0] > min_l) & (lab[:, 0] < max_l)
    if alpha is not None:
        keep &= alpha.reshape(-1) > 0.9
    return lab[keep], flat[keep]


def main():
    anchors = []
    report = []
    for gid, src in SRC.items():
        master = Image.open(ROOT / "public/images/rail/master" / f"{gid}-front.png").convert("RGBA")
        arr = np.asarray(master, dtype=np.float64) / 255.0
        # Ignore the hanger band so only fabric is measured.
        body = arr[200:, :, :]
        lab_px, rgb_px = fabric_pixels(body[..., :3], body[..., 3])
        gen = clusters(lab_px, rgb_px, k=2, min_share=0.15)
        if not gen:
            continue

        orig = Image.open(PROJECT / src).convert("RGB")
        o = np.asarray(orig, dtype=np.float64) / 255.0
        h, w, _ = o.shape
        crop = o[int(h * 0.10) : int(h * 0.95), int(w * 0.12) : int(w * 0.88)]
        o_lab, o_rgb = fabric_pixels(crop)

        for g in gen:
            d = np.linalg.norm(o_lab - g["lab"], axis=1)
            near = o_lab[d < np.percentile(d, 2.0)]
            near_rgb = o_rgb[d < np.percentile(d, 2.0)]
            if len(near) < 400:
                continue
            target = np.median(near, axis=0)
            target_rgb = np.median(near_rgb, axis=0)
            delta = float(np.linalg.norm(target - g["lab"]))
            anchors.append(
                {
                    "id": gid,
                    "current_lab": [round(float(x), 2) for x in g["lab"]],
                    "target_lab": [round(float(x), 2) for x in target],
                    "current_rgb": [round(float(x) * 255) for x in g["rgb"]],
                    "target_rgb": [round(float(x) * 255) for x in target_rgb],
                    "deltaE": round(delta, 1),
                    "share": round(g["share"], 2),
                }
            )
            report.append(
                f"{gid}: gen #{''.join(f'{int(v*255):02X}' for v in g['rgb'])} "
                f"orig #{''.join(f'{int(v*255):02X}' for v in target_rgb)} dE={delta:.1f}"
            )

    (ROOT / "scripts" / "rail-color-anchors.json").write_text(json.dumps(anchors, indent=1))
    print("\n".join(report))


if __name__ == "__main__":
    main()
